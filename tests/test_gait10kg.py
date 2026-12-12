"""Contract tests for from-scratch Gen3 rewards on the 10 kg 0319 terrain engine."""

import jax
import jax.numpy as jnp
import mujoco
import numpy as np
import pytest

from roborigo_rl_jax import env
from roborigo_rl_jax.sim import Sim


@pytest.fixture(scope="module")
def sim():
    return Sim(num_envs=4, physics=False, terrain=True)


def test_10kg_asset_and_v5arm_domain_randomization(sim):
    assert float(sim.m.body_mass.sum()) == pytest.approx(10.0, abs=1e-5)
    assert env.DEFAULT_HEIGHT == pytest.approx(0.38018480287871786)
    w = sim.world(jax.random.PRNGKey(7))
    mass = np.asarray(w.body_mass)
    nominal = np.asarray(sim.m.body_mass)
    positive = nominal > 0
    ratio = mass[:, positive] / nominal[None, positive]
    torso_pos = int(np.flatnonzero(np.flatnonzero(positive) == sim.torso)[0])
    assert np.all((ratio[:, torso_pos] >= 0.6) & (ratio[:, torso_pos] <= 1.3))
    np.testing.assert_allclose(np.delete(ratio, torso_pos, axis=1), 1.0, rtol=0, atol=1e-6)
    np.testing.assert_allclose(w.dof_armature, np.broadcast_to(sim.m.dof_armature, (4, sim.m.nv)))
    np.testing.assert_allclose(w.act.kp, np.broadcast_to(env.KP, (4, env.J)))
    np.testing.assert_allclose(w.act.kd, np.broadcast_to(env.KD, (4, env.J)))
    mu = np.asarray(w.geom_friction)[:, sim.foot_geoms, 0]
    assert np.all((mu >= 0.3) & (mu <= 1.6))
    solref = np.asarray(w.geom_solref)[:, sim.foot_geoms, 0]
    assert np.all((solref >= 0.02) & (solref <= 0.05))
    torso_ipos = np.asarray(w.body_ipos)[:, sim.torso] - np.asarray(sim.m.body_ipos)[sim.torso]
    assert np.all((torso_ipos[:, 0] >= -0.025) & (torso_ipos[:, 0] <= 0.02))
    np.testing.assert_allclose(torso_ipos[:, 1:], 0.0, atol=1e-8)
    base_ipos = np.asarray(w.body_ipos)[:, sim.base] - np.asarray(sim.m.body_ipos)[sim.base]
    assert np.all(np.abs(base_ipos) <= 0.01)
    assert np.max(np.abs(w.bias)) <= env.ENCODER_BIAS
    assert not hasattr(w, "act_delay")


def test_elbow_defaults_match_the_10kg_joint_convention(sim):
    left = env.DOF.index("left_elbow_pitch")
    right = env.DOF.index("right_elbow_pitch")
    assert env.DEFAULT_Q[left] == pytest.approx(-0.60)
    assert env.DEFAULT_Q[right] == pytest.approx(0.60)
    assert sim.m.joint("robot_left_elbow_pitch_joint").axis[1] == pytest.approx(-1.0)
    assert sim.m.joint("robot_right_elbow_pitch_joint").axis[1] == pytest.approx(1.0)
    assert env.DEFAULT_Q[left] * sim.m.joint("robot_left_elbow_pitch_joint").axis[1] > 0
    assert env.DEFAULT_Q[right] * sim.m.joint("robot_right_elbow_pitch_joint").axis[1] > 0


def test_level_feet_use_native_upward_sole_normal(sim):
    qpos = np.zeros(7 + env.J, np.float32)
    qpos[:3] = [0, 0, env.DEFAULT_HEIGHT]
    qpos[3] = 1.0
    qpos[7:] = env.DEFAULT_Q
    data = mujoco.MjData(sim.m)
    data.qpos[:] = qpos
    mujoco.mj_forward(sim.m, data)
    feet = [sim.m.body(f"robot_{side}_ankle_roll_link").id for side in ("left", "right")]
    native_up = np.asarray([data.xmat[body].reshape(3, 3)[2, 2] for body in feet])
    assert np.all(native_up > .99)
    S = (jnp.asarray(qpos[None, :3]), jnp.eye(3)[None], jnp.zeros((1, 3)), jnp.zeros((1, 3)),
         jnp.asarray(qpos[None, 7:]), jnp.zeros((1, env.J)))
    view = sim.view_state(S)
    np.testing.assert_allclose(np.asarray(view.kin.foot_up[0, :, 2]), native_up, rtol=0, atol=1e-6)


def test_gen3_flat_weights_stay_full_and_rough_uses_weak_priors():
    t = jnp.zeros((2,), jnp.int32)
    cmd = jnp.tile(jnp.asarray([.4, 0, 0]), (2, 1))
    _, active, phase_obs = env.gait_state(t, cmd, jnp.zeros((2,), bool))
    np.testing.assert_allclose(phase_obs, [[0, 1], [0, 1]], atol=1e-7)
    assert bool(active.all())
    assert env.OBS_DIM == 296 and env.FRAME_DIM == 74
    expected = {"action_rate": -.15, "joint_acc": -7.5e-7, "body_ang_vel": -.1, "body_pitch_roll_ang_vel": -1.0,
                "foot_gait": .5, "foot_clearance": -2.5, "feet_air_time": 1.0,
                "phase_joint_reference": -.6, "swing_foot_orientation": -1.5}
    rough = {"action_rate": -.01, "body_ang_vel": 0., "body_pitch_roll_ang_vel": 0.,
             "foot_gait": .25, "foot_clearance": -.25, "feet_air_time": .20,
             "phase_joint_reference": -.06, "swing_foot_orientation": 0.}
    for key, value in expected.items():
        assert env.WEIGHTS[key] == value
        terms = {k: jnp.zeros(2) for k in env.TERMS}
        terms[key] = jnp.ones(2)
        assert env.weighted(terms)[key] == pytest.approx(env.DT * value)
        assert env.weighted(terms, terrain_adaptive=True)[key] == pytest.approx(env.DT * rough.get(key, value))
        assert env.weighted(terms, terrain_adaptive=True, terrain_rewards="full")[key] == pytest.approx(env.DT * value)
        assert env.weighted(terms, terrain_adaptive=True, terrain_rewards="weak_weights_full_clearance")[key] == pytest.approx(env.DT * rough.get(key, value))
        isolated = value if key == "action_rate" else rough.get(key, value)
        assert env.weighted(terms, terrain_adaptive=True, terrain_rewards="weak_full_action_rate")[key] == pytest.approx(env.DT * isolated)
        phase_isolated = value if key in ("action_rate", "phase_joint_reference") else rough.get(key, value)
        assert env.weighted(terms, terrain_adaptive=True, terrain_rewards="weak_full_action_phase")[key] == pytest.approx(env.DT * phase_isolated)
        gait_isolated = value if key in ("action_rate", "phase_joint_reference", "foot_gait") else rough.get(key, value)
        assert env.weighted(terms, terrain_adaptive=True, terrain_rewards="weak_full_action_phase_gait")[key] == pytest.approx(env.DT * gait_isolated)


def test_terrain_curriculum_cap_is_task_configurable(sim):
    assert sim.terrain_max_level == 5
    assert sim.terrain_rewards == "weak"
    full = Sim(num_envs=2, physics=False, terrain=True, terrain_max_level=10, terrain_rewards="full")
    assert full.terrain_max_level == 10
    assert full.terrain_rewards == "full"
    split = Sim(num_envs=2, physics=False, terrain=True, terrain_max_level=10,
                terrain_rewards="weak_weights_full_clearance")
    assert split.terrain_rewards == "weak_weights_full_clearance"
    action_rate = Sim(num_envs=2, physics=False, terrain=True, terrain_max_level=10,
                      terrain_rewards="weak_full_action_rate")
    assert action_rate.terrain_rewards == "weak_full_action_rate"
    action_phase = Sim(num_envs=2, physics=False, terrain=True, terrain_max_level=10,
                       terrain_rewards="weak_full_action_phase")
    assert action_phase.terrain_rewards == "weak_full_action_phase"
    action_phase_gait = Sim(num_envs=2, physics=False, terrain=True, terrain_max_level=10,
                            terrain_rewards="weak_full_action_phase_gait")
    assert action_phase_gait.terrain_rewards == "weak_full_action_phase_gait"


def test_group_delays_preserve_command_phase_and_action_channels():
    raw = jnp.arange(env.FRAME_DIM, dtype=jnp.float32)[None]
    raw_hist = jnp.stack((raw + 100, raw + 200), axis=1)
    delayed = env.delay_frame(raw, raw_hist, jnp.asarray([[0, 1, 2, 1]], jnp.int32))
    np.testing.assert_allclose(delayed[0, 0:3], raw[0, 0:3])
    np.testing.assert_allclose(delayed[0, 3:6], raw_hist[0, 0, 3:6])
    np.testing.assert_allclose(delayed[0, 6:11], raw[0, 6:11])  # command + Gen3 sin/cos
    np.testing.assert_allclose(delayed[0, 11:32], raw_hist[0, 1, 11:32])
    np.testing.assert_allclose(delayed[0, 32:53], raw_hist[0, 0, 32:53])
    np.testing.assert_allclose(delayed[0, 53:74], raw[0, 53:74])
    assert env._NOISE[32:53].min() == pytest.approx(1.5)
    d = jnp.zeros((8, 4), jnp.int32)
    phase = env.sample_delay_phase(jax.random.PRNGKey(0), 8)
    assert phase.shape == (8, 4) and set(np.unique(phase)).issubset(set(range(50)))
    t = jnp.ones(8, jnp.int32)
    updated = env.update_delay(jax.random.PRNGKey(1), d, phase, t)
    scheduled = ((t[:, None] + phase) % env.DELAY_UPDATE_PERIOD) == 0
    np.testing.assert_array_equal(np.asarray(updated)[~np.asarray(scheduled)], np.asarray(d)[~np.asarray(scheduled)])
    np.testing.assert_array_equal(env.update_delay(jax.random.PRNGKey(2), d, phase, t, active=False), d)


def test_real_terrain_init_and_step_keep_gen3_rollout_state():
    physics = Sim(num_envs=4, physics=True, terrain=True, random_start=False, nconmax=64, nccdmax=8, prob_shove=1.0)
    state = physics.init(jax.random.PRNGKey(3))
    assert state.obs.shape == (4, 296) and state.raw_obs.shape == (4, 2, 74)
    assert state.footstep.air.shape == (4, 2)
    assert state.target_hist.shape == (4, 2, env.J)
    assert state.act_delay.shape == (4, env.J)
    assert bool(jnp.all(state.act_fresh == 2))
    assert state.delay_phase.shape == (4, 4)
    np.testing.assert_array_equal(state.delay, jnp.zeros((4, 4), jnp.int32))
    mass_ratio = np.asarray(state.world.body_mass[:, physics.torso]) / physics.m.body_mass[physics.torso]
    np.testing.assert_allclose(np.asarray(state.world.body_inertia[:, physics.torso]),
                               np.asarray(physics.m.body_inertia[physics.torso])[None] * mass_ratio[:, None], rtol=1e-6)
    assert set(np.unique(state.act_delay)).issubset(set(range(2, 9)))
    limited = physics.set_terrain(state, 10)
    assert int(limited.terrain_level.max()) == 5
    assert physics.context(state).shape == (4, 12)
    for _ in range(2):
        state, transition = physics.step(state, jnp.zeros((4, env.J)))
        assert bool(jnp.isfinite(state.obs).all())
        assert bool(jnp.isfinite(state.gyro).all())
        assert bool(jnp.isfinite(transition.reward).all())
        assert transition.parts.shape == (4, len(env.TERMS))
        assert not bool(transition.diverged.any())
