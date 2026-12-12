"""Numerical checks specific to the RoboRigo RL JAX port, all on CPU and without importing the retired training project."""

from pathlib import Path
import hashlib
import json
import xml.etree.ElementTree as ET

import jax
import jax.numpy as jnp
import mujoco
from mujoco import mjx
import numpy as np
import pytest

from roborigo_rl_jax import amp, critic, env, nets
from roborigo_rl_jax.getup_amp import GetupDemos
from roborigo_rl_jax.rot import quat_to_mat
from roborigo_rl_jax.sim import Sim, add_root_velocity_push, contact_budget, native_hull_vertices


ROOT = Path(__file__).resolve().parents[1]
GAIT = ROOT / "data" / "roborigo" / "gait"
RECOVERY = ROOT / "data" / "roborigo" / "recovery"


@pytest.fixture(scope="module")
def sim():
    amp.use_wrists(False)
    return Sim(num_envs=16, physics=False, walk_dir=str(GAIT), floor_dir=str(RECOVERY))


def motion_pair(n=4):
    path = sorted(GAIT.glob("*.npz"))[0]
    with np.load(path, allow_pickle=False) as d:
        def state(k):
            xyzw = jnp.asarray(d["root_quat"][k])
            return (jnp.asarray(d["root_pos"][k]), quat_to_mat(jnp.stack([xyzw[3], xyzw[0], xyzw[1], xyzw[2]], -1)),
                    jnp.asarray(d["root_lin_vel"][k]), jnp.asarray(d["root_ang_vel"][k]),
                    jnp.asarray(d["dof_pos"][k]), jnp.asarray(d["dof_vel"][k]))
        return state(np.arange(n)), state(np.arange(1, n + 1))


def finite_tree(tree):
    return all(bool(jnp.isfinite(x).all()) for x in jax.tree.leaves(tree))


def tree_norm(tree):
    return sum(float(jnp.sum(jnp.abs(x))) for x in jax.tree.leaves(tree))


def test_reset_banks_and_amp_windows(sim):
    world = sim.world(jax.random.PRNGKey(0))
    assert world.rand.shape == (16, 8) and world.act.effort.shape == (16, env.J)
    assert world.body_mass.shape == (16, sim.m.nbody) and world.body_inertia.shape == (16, sim.m.nbody, 3)
    assert world.geom_solref.shape == (16, sim.m.ngeom, 2)
    assert world.actuator_forcerange.shape == (16, env.J, 2)
    np.testing.assert_allclose(np.asarray(world.actuator_forcerange[..., 1]), np.asarray(world.act.effort), rtol=1e-6)
    mass_ratio = np.asarray(world.body_mass[:, sim.torso]) / sim.m.body_mass[sim.torso]
    assert np.all((mass_ratio >= env.TORSO_MASS_SCALE[0]) & (mass_ratio <= env.TORSO_MASS_SCALE[1]))
    other = np.ones(sim.m.nbody, bool)
    other[sim.torso] = False
    other[0] = False
    other_mass_error = np.max(np.abs(np.asarray(world.body_mass[:, other]) - np.asarray(sim.m.body_mass[other])[None]))
    assert other_mass_error < 1e-5, other_mass_error
    qpos, qvel, was_up = sim._fresh(jax.random.PRNGKey(1), world)
    assert qpos.shape == (16, 7 + env.J) and qvel.shape == (16, 6 + env.J)
    assert bool(jnp.isfinite(qpos).all() and jnp.isfinite(qvel).all())
    sim.dx = mjx.make_data(sim.m)  # the lightweight fixture otherwise leaves data creation to the physics constructor
    state = sim.init(jax.random.PRNGKey(2))
    assert state.obs.shape == (16, env.OBS_DIM) and state.raw_obs.shape == (16, 2, env.FRAME_DIM)
    assert state.delay.shape == (16, 4) and state.gyro.shape == (16, 3)
    assert not hasattr(state, "a_last_prev") and not hasattr(state.world, "act_delay")
    assert sim.context(state).shape == (16, env.DYNAMICS_CONTEXT_DIM)
    S = (qpos[:, :3], quat_to_mat(qpos[:, 3:7]), qvel[:, :3],
         jax.vmap(lambda R, w: R @ w)(quat_to_mat(qpos[:, 3:7]), qvel[:, 3:6]), qpos[:, 7:], qvel[:, 6:])
    view = sim.view_state(S)
    assert view.soles.shape[0] == was_up.shape[0] == 16
    assert sim.soft_contact(view.soles).shape == (16, 2)
    assert bool(jnp.isfinite(view.clearance).all())

    demos = amp.Demos(str(GAIT), sim, 10)
    robot = demos.sample(jax.random.PRNGKey(2), 8, demos.start_cmd[:8], jnp.ones((8,)))
    assert robot.shape == (8, 10, 60) and bool(jnp.isfinite(robot).all())
    getup = GetupDemos(str(RECOVERY), sim, 10)
    assert getup.n_windows > 0
    down = getup.sample(jax.random.PRNGKey(3), 8)
    assert down.shape == (8, 10, 60) and bool(jnp.isfinite(down).all())


def test_periodic_push_adds_world_velocity_without_touching_joints():
    qpos = jnp.zeros((2, 7)).at[:, 3].set(1.0)
    qvel = jnp.arange(2 * (6 + env.J), dtype=jnp.float32).reshape(2, -1) / 100
    kick = jnp.asarray([[.2, -.3, .4, .1, -.2, .3], [1., 1., 1., 1., 1., 1.]])
    out = add_root_velocity_push(qpos, qvel, jnp.asarray([True, False]), kick)
    np.testing.assert_allclose(np.asarray(out[0, :6]), np.asarray(qvel[0, :6] + kick[0]), atol=1e-7)
    np.testing.assert_allclose(np.asarray(out[0, 6:]), np.asarray(qvel[0, 6:]), atol=0)
    np.testing.assert_allclose(np.asarray(out[1]), np.asarray(qvel[1]), atol=0)


def test_ccd_budget_is_independent_and_backwards_compatible():
    assert contact_budget(4096, 64) == (262144, 262144)
    assert contact_budget(4096, 64, 16) == (262144, 65536)
    with pytest.raises(ValueError):
        contact_budget(4096, 64, 65)


def test_native_assets_and_command_envelope(sim):
    robot = np.asarray([sim.m.body(i).name.startswith("robot_") for i in range(sim.m.nbody)])
    visual = [g for g in range(sim.m.ngeom) if robot[sim.m.geom_bodyid[g]] and sim.m.geom_contype[g] == 0]
    collision = [g for g in range(sim.m.ngeom) if robot[sim.m.geom_bodyid[g]] and sim.m.geom_contype[g] > 0]
    assert len(visual) == len(collision) == 22
    for g in collision:
        name = sim.m.geom(g).name
        if name.endswith("_foot_collision"):
            assert sim.m.geom_condim[g] == 3 and float(sim.m.geom_friction[g, 0]) == 1.0
        else:
            assert sim.m.geom_condim[g] == 1
    assert sum(len(native_hull_vertices(sim.m, k)) for k in range(sim.m.nmesh)) > 0

    manifest = json.loads((ROOT / "assets/roborigo/build_manifest.json").read_text(encoding="utf-8"))
    assert manifest["native_meshes"] and len(manifest["mesh_sha256"]) == 22
    assert np.isclose(manifest["default_height"], env.DEFAULT_HEIGHT, atol=1e-9)
    assert np.isclose(manifest["source_total_mass"], 10.0, atol=1e-9)
    for filename, expected in manifest["mesh_sha256"].items():
        assert hashlib.sha256((ROOT / "assets/roborigo/meshes" / filename).read_bytes()).hexdigest() == expected

    np.testing.assert_allclose(env.CMD_RANGE, [[-0.8, 0.8], [-0.6, 0.6], [-0.8, 0.8]])
    cmd = env.sample_cmd(jax.random.PRNGKey(123), 256)
    assert bool(jnp.all(cmd.vel >= env.CMD_RANGE[:, 0]) and jnp.all(cmd.vel <= env.CMD_RANGE[:, 1]))
    scaled = env.sample_cmd(jax.random.PRNGKey(123), 256, env.SPEED_STAGES[0])
    bound = env.CMD_RANGE * env.SPEED_STAGES[0][:, None]
    assert bool(jnp.all(scaled.vel >= bound[:, 0]) and jnp.all(scaled.vel <= bound[:, 1]))
    np.testing.assert_allclose(np.asarray(scaled.scale), env.SPEED_STAGES[0])
    low = env.sample_cmd(jax.random.PRNGKey(124), 2, env.SPEED_STAGES[0])
    full = env.sample_cmd(jax.random.PRNGKey(125), 2)
    merged = env.where_cmd(jnp.array([True, False]), low, full)
    np.testing.assert_allclose(np.asarray(merged.scale), env.SPEED_STAGES[0])
    assert env.curriculum_level({"reward": 0.0, "up_frac": 0.0, "ep_len": 0.0}) == 0
    assert env.curriculum_level({"reward": 0.025, "up_frac": 0.99, "ep_len": 1000}) == len(env.SPEED_STAGES) - 1


def test_urdf_mechanics_match_compiled_mjcf(sim):
    root = ET.parse(ROOT / "assets/roborigo/urdf/Roborigo.urdf").getroot()
    joints = {e.find("child").get("link"): e for e in root.findall("joint")}
    for link in root.findall("link"):
        name = link.get("name")
        body = sim.m.body(f"robot_{name}")
        source = link.find("inertial")
        # the builder serialises mass, inertia and origins with 7 significant digits, so allow 1e-6
        np.testing.assert_allclose(sim.m.body_mass[body.id], float(source.find("mass").get("value")), atol=1e-6)
        np.testing.assert_allclose(sim.m.body_ipos[body.id], [float(x) for x in source.find("origin").get("xyz").split()], atol=1e-6)
        a = source.find("inertia").attrib
        tensor = np.array([[a["ixx"], a["ixy"], a["ixz"]],
                           [a["ixy"], a["iyy"], a["iyz"]],
                           [a["ixz"], a["iyz"], a["izz"]]], dtype=np.float64)
        rotation = np.empty(9)
        mujoco.mju_quat2Mat(rotation, sim.m.body_iquat[body.id])
        rotation = rotation.reshape(3, 3)
        rebuilt = rotation @ np.diag(sim.m.body_inertia[body.id]) @ rotation.T
        np.testing.assert_allclose(rebuilt, tensor, atol=1e-6)
        if name == "base_link":
            continue
        joint = joints[name]
        origin = joint.find("origin")
        np.testing.assert_allclose(sim.m.body_pos[body.id], [float(x) for x in origin.get("xyz").split()], atol=1e-6)
        mj_joint = sim.m.joint(f"robot_{joint.get('name')}")
        np.testing.assert_allclose(sim.m.jnt_axis[mj_joint.id], [float(x) for x in joint.find("axis").get("xyz").split()], atol=1e-6)
        limit = joint.find("limit")
        np.testing.assert_allclose(sim.m.jnt_range[mj_joint.id], [float(limit.get("lower")), float(limit.get("upper"))], atol=1e-9)


def test_persistent_source_knee_foot_contacts_are_excluded(sim):
    pairs = {frozenset((side + "_knee_link", side + "_ankle_roll_link")) for side in ("left", "right")}
    assert sim.m.nexclude == len(pairs)
    for bank in (GAIT, RECOVERY):
        for path in bank.glob("*.npz"):
            with np.load(path, allow_pickle=False) as z:
                for k in (0, len(z["dof_pos"]) // 2, len(z["dof_pos"]) - 1):
                    data = mujoco.MjData(sim.m)
                    data.qpos[:] = np.concatenate([z["root_pos"][k], z["root_quat"][k], z["dof_pos"][k]])
                    mujoco.mj_forward(sim.m, data)
                    for c in data.contact:
                        bodies = {sim.m.body(int(sim.m.geom_bodyid[g])).name.removeprefix("robot_") for g in c.geom}
                        assert not any(pair <= bodies for pair in pairs), (path, k, bodies)


def test_world_model_inverse_updates_and_actor_reward_gradient(sim):
    S0, S1 = motion_pair()
    n = S0[0].shape[0]
    v0 = sim.view_state(S0)
    a0 = jnp.zeros((n, env.J))
    bias = jnp.zeros((n, env.J))
    xi = jnp.zeros((n, env.DYNAMICS_CONTEXT_DIM))
    target = env.joint_target(a0, bias)
    x = nets.wm_inputs(S0, S0[0][:, 2], v0.soles, target, xi)
    from roborigo_rl_jax.terrain import TERRAIN_FEATURE_DIM
    x_terrain = nets.wm_inputs(S0, S0[0][:, 2], v0.soles, target, xi, jnp.zeros((n, TERRAIN_FEATURE_DIM)))
    assert x_terrain.shape[-1] == x.shape[-1] + TERRAIN_FEATURE_DIM
    assert env.OBS_DIM == 296  # four 74-D frames including the scheduled gait phase
    y = nets.wm_targets(S0, S1, env.DT)

    # The target/integrator pair must reconstruct the actual next state; a finite gradient alone cannot establish this.
    reconstructed = nets.wm_integrate(S0, y, env.DT)
    inverse_error = jnp.max(jnp.abs(nets.state_error(reconstructed, S1)))
    assert float(inverse_error) < 2e-4, float(inverse_error)

    params, bufs = nets.wm_init(jax.random.PRNGKey(4), x.shape[-1], y.shape[-1], (64, 64))
    bufs["in_norm"] = nets.rn_update(bufs["in_norm"], x)
    bufs["out_norm"] = nets.rn_update(bufs["out_norm"], y)
    params["net"][-1]["w"] = 1e-3 * jax.random.normal(jax.random.PRNGKey(5), params["net"][-1]["w"].shape)
    params["net"][-1]["b"] = jnp.zeros_like(params["net"][-1]["b"])

    def wm_loss(net):
        p = {**params, "net": net}
        pred = nets.wm_step(p, bufs, S0, S0[0][:, 2], v0.soles, target, xi, env.DT)
        return jnp.mean(nets.state_error(pred, S1) ** 2)

    wl, wg = jax.value_and_grad(lambda net: wm_loss(net))(params["net"])
    assert np.isfinite(wl) and finite_tree(wg) and tree_norm(wg) > 0

    pi = nets.pi_init(jax.random.PRNGKey(6), env.OBS_DIM, env.J)
    obs = 0.01 * jax.random.normal(jax.random.PRNGKey(7), (n, env.OBS_DIM))
    cmd = env.command(env.sample_cmd(jax.random.PRNGKey(8), n), S0[1])

    def rollout(a):
        tgt = env.joint_target(a, bias)
        S_hat = nets.wm_step(params, bufs, S0, S0[0][:, 2], v0.soles, tgt, xi, env.DT)
        return S_hat, sim.view_state(S_hat)

    # Confirm that the action itself reaches the learned dynamics, independently of the direct action-rate penalty.
    def dynamics_loss(a):
        S_hat, _ = rollout(a)
        return jnp.sum(nets.increments(S0, S_hat) ** 2)

    ag = jax.grad(dynamics_loss)(a0)
    assert finite_tree(ag) and tree_norm(ag) > 0

    def actor_loss(pi_):
        a = nets.ode_step(nets.pi_apply(pi_, obs), a0, 3.24, 20.0)
        S_hat, view = rollout(a)
        contact = sim.soft_contact(view.soles)
        terms = env.reward_terms(S0, S_hat, view.kin, a, a0, cmd, jnp.zeros(n, bool), jnp.zeros(n), contact,
                                 jnp.zeros(n), sim.q_soft)
        return -jnp.mean(sum(env.weighted(terms).values()))

    al, pg = jax.value_and_grad(actor_loss)(pi)
    assert np.isfinite(al) and finite_tree(pg) and tree_norm(pg) > 0


def test_critic_completes_an_update():
    st = critic.init(jax.random.PRNGKey(9), 12, hidden=(32, 16))
    x = 0.1 * jax.random.normal(jax.random.PRNGKey(10), (3, 8, 12))
    r = 0.1 * jax.random.normal(jax.random.PRNGKey(11), (2, 8))
    d = jnp.zeros((2, 8))
    st2, loss = critic.fit(st, x, r, d, jax.random.PRNGKey(12), 0.99, 0.95, 3e-4, epochs=1, minibatches=2)
    assert np.isfinite(loss) and finite_tree(st2["net"])
    assert tree_norm(jax.tree.map(lambda a, b: a - b, st["net"], st2["net"])) > 0


def test_full_checkpoint_expands_only_privileged_inputs(tmp_path):
    from roborigo_rl_jax.terrain import TERRAIN_FEATURE_DIM
    from roborigo_rl_jax.train import load_full, save_full

    privileged_dim = 2 + TERRAIN_FEATURE_DIM

    old = {
        "pi": [{"w": jnp.ones((2, 3))}],
        "wm": {"net": [{"w": jnp.ones((2, 4))}]},
        "wm_b": {"in_norm": {"mean": jnp.zeros(2), "var": jnp.ones(2)}},
        "critic": {"net": [{"w": jnp.ones((2, 5))}], "norm": {"mean": jnp.zeros(2), "var": jnp.ones(2)}},
    }
    new = {
        "pi": [{"w": jnp.zeros((2, 3))}],
        "wm": {"net": [{"w": jnp.zeros((privileged_dim, 4))}]},
        "wm_b": {"in_norm": {"mean": jnp.zeros(privileged_dim), "var": jnp.zeros(privileged_dim)}},
        "critic": {"net": [{"w": jnp.zeros((privileged_dim, 5))}], "norm": {"mean": jnp.zeros(privileged_dim), "var": jnp.zeros(privileged_dim)}},
    }
    path = tmp_path / "old.npz"
    save_full(str(path.with_suffix("")), old)
    got = load_full(new, str(path), expanded_dim=TERRAIN_FEATURE_DIM)
    np.testing.assert_array_equal(np.asarray(got["pi"][0]["w"]), np.asarray(old["pi"][0]["w"]))
    np.testing.assert_array_equal(np.asarray(got["wm"]["net"][0]["w"])[:2], np.asarray(old["wm"]["net"][0]["w"]))
    assert np.all(np.asarray(got["wm"]["net"][0]["w"])[2:] == 0)
    assert np.all(np.asarray(got["wm_b"]["in_norm"]["mean"]) == 0)
    assert np.all(np.asarray(got["wm_b"]["in_norm"]["var"]) == 1)
    np.testing.assert_array_equal(np.asarray(got["critic"]["net"][0]["w"])[:2], np.asarray(old["critic"]["net"][0]["w"]))
    assert np.all(np.asarray(got["critic"]["net"][0]["w"])[2:] == 0)
    assert np.all(np.asarray(got["critic"]["norm"]["var"]) == 1)


def test_actor_only_init_restores_average_and_freezes_obs_norm(tmp_path):
    from roborigo_rl_jax.train import load_actor

    pi = nets.pi_init(jax.random.PRNGKey(30), env.OBS_DIM, env.J)
    avg = jax.tree.map(lambda x: x + 1.0, pi)
    carry = {
        "pi": pi,
        "avg": avg,
        "obs_norm": nets.rn_init(env.OBS_DIM),
        "wm": {"fresh": jnp.asarray(7.0)},
        "opt_pi": {"fresh": jnp.asarray(8.0)},
    }
    path = tmp_path / "source.npz"
    flat = {
        "obs_norm/mean": np.linspace(-1, 1, env.OBS_DIM, dtype=np.float32),
        "obs_norm/var": np.full(env.OBS_DIM, 2.0, np.float32),
        "ode/dmax": np.float32(3.24),
        "ode/amax": np.float32(20.0),
    }
    for name, tree in (("avg", avg), ("live", pi)):
        for i, layer in enumerate(tree):
            for key, value in layer.items():
                flat[f"{name}/{i}/{key}"] = np.asarray(value)
    np.savez(path, **flat)
    got = load_actor(carry, str(path), (3.24, 20.0))
    for actual, expected in zip(got["pi"], avg):
        for key in expected:
            np.testing.assert_array_equal(np.asarray(actual[key]), np.asarray(expected[key]))
    # R01 regression: live/average actors may have equal values but cannot
    # alias one device buffer when a compiled program donates its input carry.
    for live_layer, avg_layer in zip(got["pi"], got["avg"]):
        for key in live_layer:
            assert live_layer[key] is not avg_layer[key]
    touched = jax.jit(lambda state: jax.tree.map(lambda x: x + 0.0, state), donate_argnums=(0,))(
        {"pi": got["pi"], "avg": got["avg"]})
    assert finite_tree(touched)
    np.testing.assert_array_equal(np.asarray(got["obs_norm"]["mean"]), flat["obs_norm/mean"])
    np.testing.assert_array_equal(np.asarray(got["obs_norm"]["var"]), flat["obs_norm/var"])
    assert float(got["obs_norm"]["count"]) == pytest.approx(2e8)
    assert float(got["wm"]["fresh"]) == 7.0 and float(got["opt_pi"]["fresh"]) == 8.0
    with pytest.raises(ValueError, match="does not match"):
        load_actor(carry, str(path), (1.0, 20.0))
