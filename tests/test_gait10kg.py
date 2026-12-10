"""Contract tests for the 10 kg 0319 / v5arm-DR / minimal-gait experiment."""

import jax
import jax.numpy as jnp
import numpy as np
import pytest

from roborigo_rl_jax import env
from roborigo_rl_jax.sim import Sim, unflatten


@pytest.fixture(scope="module")
def sim():
    return Sim(num_envs=4, physics=False, gait_phase=True)


def test_10kg_asset_and_v5arm_domain_randomization(sim):
    assert float(sim.m.body_mass.sum()) == pytest.approx(10.0, abs=1e-5)
    assert env.DEFAULT_HEIGHT == pytest.approx(0.38018480287871786)
    w = sim.world(jax.random.PRNGKey(7))
    mass = np.asarray(w.body_mass)
    nominal = np.asarray(sim.m.body_mass)
    positive = nominal > 0
    ratio = mass[:, positive] / nominal[None, positive]
    assert np.all((ratio >= 0.6 - 1e-6) & (ratio <= 1.3 + 1e-6))
    torso_pos = int(np.flatnonzero(np.flatnonzero(positive) == sim.torso)[0])
    assert np.all(np.delete(ratio, torso_pos, axis=1) == pytest.approx(1.0))
    assert np.asarray(w.dof_armature) == pytest.approx(np.broadcast_to(sim.m.dof_armature, (4, sim.m.nv)))
    assert np.asarray(w.act.kp) == pytest.approx(np.broadcast_to(env.KP, (4, env.J)))
    assert np.asarray(w.act.kd) == pytest.approx(np.broadcast_to(env.KD, (4, env.J)))
    mu = np.asarray(w.geom_friction)[:, sim.foot_geoms, 0]
    assert np.all((mu >= 0.3) & (mu <= 1.6))
    solref = np.asarray(w.geom_solref)[:, sim.foot_geoms, 0]
    assert np.all((solref >= 0.02) & (solref <= 0.05))
    torso_ipos = np.asarray(w.body_ipos)[:, sim.torso] - np.asarray(sim.m.body_ipos)[sim.torso]
    assert np.all((torso_ipos[:, 0] >= -0.025) & (torso_ipos[:, 0] <= 0.02))
    assert torso_ipos[:, 1:] == pytest.approx(0.0, abs=1e-8)
    base_ipos = np.asarray(w.body_ipos)[:, sim.base] - np.asarray(sim.m.body_ipos)[sim.base]
    assert np.all(np.abs(base_ipos) <= 0.01)


def test_sim_init_and_step_cover_reset_shove_and_delayed_observation():
    physics = Sim(num_envs=4, physics=True, terrain=True, gait_phase=True, nconmax=64, nccdmax=8, prob_shove=1.0)
    mask = physics.gait_ref_mask(jnp.asarray(physics.course.origins[0]))
    np.testing.assert_array_equal(mask, [False, False, False, True, True, True, True])
    state = physics.init(jax.random.PRNGKey(11))
    state, transition = physics.step(state, jnp.zeros((4, env.J), jnp.float32))
    assert state.obs.shape == (4, env.OBS_DIM)
    assert state.raw_obs.shape == (4, 2, env.FRAME_DIM)
    assert state.delay.shape == (4, 4)
    assert bool(jnp.isfinite(state.obs).all())
    assert bool(jnp.isfinite(transition.reward).all())


def test_group_delay_and_gyro_noise_contract():
    raw = jnp.arange(env.FRAME_DIM, dtype=jnp.float32)[None]
    prev = raw + 100
    prev2 = raw + 200
    raw_hist = jnp.concatenate((prev[:, None], prev2[:, None]), axis=1)
    delay = jnp.asarray([[0, 1, 2, 0]], jnp.int32)
    out = np.asarray(env.delay_frame(raw, raw_hist, delay))[0]
    assert out[0:3] == pytest.approx(np.asarray(raw[0, 0:3]))
    assert out[3:6] == pytest.approx(np.asarray(prev[0, 3:6]))
    assert out[6:9] == pytest.approx(np.asarray(raw[0, 6:9]))  # command is never delayed
    assert out[9:30] == pytest.approx(np.asarray(prev2[0, 9:30]))
    assert out[30:51] == pytest.approx(np.asarray(raw[0, 30:51]))
    assert out[51:72] == pytest.approx(np.asarray(raw[0, 51:72]))  # last action is never delayed
    assert np.asarray(env._NOISE)[30:51] == pytest.approx(np.full(env.J, 1.5))
    assert env.PUSH_INTERVAL == (5.0, 6.0)
    assert env.PUSH_ROOT == (1.0, 1.0, 0.0, 0.0, 0.0, 1.0)


def _reward_inputs():
    n = 1
    p = jnp.asarray([[0.0, 0.0, env.DEFAULT_HEIGHT]])
    r = jnp.eye(3)[None]
    zero3 = jnp.zeros((n, 3))
    q = jnp.tile(env.DEFAULT_Q[None], (n, 1))
    qd = jnp.zeros((n, env.J))
    s = (p, r, zero3, zero3, q, qd)
    kin = env.Kin(jnp.eye(3)[None], jnp.zeros((n, 3)), jnp.zeros((n, 3)), jnp.zeros((n, 2, 3)), jnp.zeros((n, 2)), jnp.full(n, env.DEFAULT_HEIGHT))
    cmd = jnp.asarray([[0.5, 0.0, 0.0]])
    recovering = jnp.zeros(n, bool)
    terminated = jnp.zeros(n)
    contact = jnp.asarray([[0.0, 1.0]])
    return s, s, kin, jnp.zeros((n, env.J)), jnp.zeros((n, env.J)), cmd, recovering, terminated, contact, jnp.zeros(n), jnp.zeros((n, env.J))


def test_b0_b1_reward_difference_and_obstacle_gate():
    args = _reward_inputs()
    t = jnp.asarray([22], jnp.int32)  # left foot in swing, right foot in stance
    b0 = env.reward_terms(*args, clearance_target=jnp.asarray([[0.04, 0.04]]), t=t, phase_mode=False)
    b1 = env.reward_terms(*args, clearance_target=jnp.asarray([[0.04, 0.04]]), t=t, phase_mode=True, gait_ref=jnp.asarray([True]))
    blocked = env.reward_terms(*args, clearance_target=jnp.asarray([[0.04, 0.04]]), t=t, phase_mode=True, gait_ref=jnp.asarray([False]))
    assert float(b0["phase_foot_clearance"][0]) == 0.0
    assert float(b0["phase_joint_reference"][0]) == 0.0
    assert float(b1["foot_clearance"][0]) == 0.0
    assert float(b1["phase_foot_clearance"][0]) > 0.0
    assert float(b1["phase_joint_reference"][0]) > 0.0
    assert float(blocked["phase_joint_reference"][0]) == 0.0


def test_b1_excess_clearance_is_free():
    args = list(_reward_inputs())
    s0, s1 = args[0], args[1]
    kin = args[2]._replace(foot_h=jnp.asarray([[0.20, 0.0]]))
    args[2] = kin
    terms = env.reward_terms(*args, clearance_target=jnp.asarray([[0.04, 0.04]]), t=jnp.asarray([22]), phase_mode=True)
    assert float(terms["phase_foot_clearance"][0]) == 0.0
