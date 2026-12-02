"""CPU checks of the environment without the GPU simulator: the scene, the actuator model against MuJoCo, forward kinematics with
velocities against MuJoCo, and the shapes of the observation, the reward terms and the AMP frame.

    JAX_PLATFORMS=cpu python -m pytest tests
"""

import os

os.environ.setdefault("JAX_PLATFORMS", "cpu")

import jax  # noqa: E402
import jax.numpy as jnp  # noqa: E402
import mujoco  # noqa: E402
import numpy as np  # noqa: E402

from roborigo_rl_jax import amp, env  # noqa: E402
from roborigo_rl_jax.sim import VelKinematics, build_scene, collider_points, unflatten  # noqa: E402


def random_state(m, rng):
    d = mujoco.MjData(m)
    d.qpos[:] = 0
    d.qpos[2] = env.DEFAULT_HEIGHT
    q = rng.normal(size=4)
    d.qpos[3:7] = q / np.linalg.norm(q)
    d.qpos[7:] = env.DEFAULT_Q + 0.3 * rng.normal(size=env.J)
    d.qvel[:] = rng.normal(size=m.nv)
    mujoco.mj_forward(m, d)
    return d


def test_scene():
    m = build_scene()
    assert m.nu == env.J and m.nq == 7 + env.J
    assert tuple(m.joint(m.actuator_trnid[i, 0]).name.removeprefix("robot_").removesuffix("_joint") for i in range(m.nu)) == env.DOF
    assert env.OBS_DIM == 288
    elbows = [env.DOF.index("left_elbow_pitch"), env.DOF.index("right_elbow_pitch")]
    np.testing.assert_allclose(env.DEFAULT_Q[elbows], [-0.60, 0.60])


def test_action_and_observation_delay_contract():
    action = jnp.ones((3, env.J))
    previous = 2 * jnp.ones((3, env.J))
    previous2 = 3 * jnp.ones((3, env.J))
    executed = env.action_with_delay(action, previous, jnp.asarray([0, 1, 2]), previous2)
    for row, value in enumerate((1, 2, 3)):
        np.testing.assert_array_equal(np.asarray(executed[row]), value * np.ones(env.J))

    previous = 5 * jnp.ones((3, env.FRAME_DIM))
    previous2 = 3 * jnp.ones((3, env.FRAME_DIM))
    frame = 7 * jnp.ones((3, env.FRAME_DIM))
    packet = env.observation_with_delay(previous, frame, jnp.asarray([0, 1, 2]), previous2=previous2)
    for row, value in enumerate((7, 5, 3)):
        np.testing.assert_array_equal(np.asarray(packet[row]), value * np.ones(env.FRAME_DIM))
    reset = env.observation_with_delay(previous[:2], frame[:2], jnp.asarray([2, 2]), jnp.asarray([True, False]), previous2[:2])
    np.testing.assert_array_equal(np.asarray(reset[0]), 7 * np.ones(env.FRAME_DIM))
    np.testing.assert_array_equal(np.asarray(reset[1]), 3 * np.ones(env.FRAME_DIM))
    assert env.OBS_DIM == 288


def test_actuator_matches_mujoco():
    m = build_scene()
    rng = np.random.default_rng(0)
    for _ in range(5):
        d = random_state(m, rng)
        q, qd = jnp.asarray(d.qpos[7:], jnp.float32), jnp.asarray(d.qvel[6:], jnp.float32)
        tgt = jnp.asarray(env.DEFAULT_Q + 0.3 * rng.normal(size=env.J), jnp.float32)
        d.ctrl[:] = np.asarray(env.actuator_ctrl(q, qd, tgt))
        mujoco.mj_forward(m, d)
        tau = np.clip(np.asarray(env.actuator_torque(q, qd, tgt)), -env.EFFORT, env.EFFORT)
        np.testing.assert_allclose(d.actuator_force, tau, atol=1e-3)


def test_actuator_speed_torque_envelope():
    np.testing.assert_allclose(env.torque_limit(jnp.zeros(env.J)), env.EFFORT, rtol=1e-6)
    np.testing.assert_allclose(env.torque_limit(jnp.asarray(env.X1)), env.EFFORT, rtol=1e-6)
    np.testing.assert_allclose(env.torque_limit(jnp.asarray((env.X1 + env.X2) / 2)), env.EFFORT / 2, rtol=1e-5)
    np.testing.assert_allclose(env.torque_limit(jnp.asarray(env.X2)), np.zeros(env.J), atol=1e-6)
    np.testing.assert_allclose(env.torque_limit(jnp.asarray(-env.X2)), np.zeros(env.J), atol=1e-6)
    np.testing.assert_allclose(env.PEAK_SPEED, 100 * 2 * np.pi / 60, rtol=1e-6)
    np.testing.assert_allclose(env.RATED_SPEED, 120 * 2 * np.pi / 60, rtol=1e-6)


def test_velocity_kinematics_matches_mujoco():
    m = build_scene()
    names = ["robot_torso_link", "robot_left_ankle_roll_link", "robot_right_elbow_pitch_link"]
    kin = VelKinematics(m, names)
    rng = np.random.default_rng(1)
    for _ in range(5):
        d = random_state(m, rng)
        S = unflatten(jnp.asarray(d.qpos[None], jnp.float32), jnp.asarray(d.qvel[None], jnp.float32))
        P, R, V, W = kin.forward_vel(*S)
        for i, n in enumerate(names):
            b = m.body(n).id
            vel = np.zeros(6)
            mujoco.mj_objectVelocity(m, d, mujoco.mjtObj.mjOBJ_XBODY, b, vel, 0)  # at the body origin, world frame
            np.testing.assert_allclose(np.asarray(P[0, i]), d.xpos[b], atol=1e-4)
            np.testing.assert_allclose(np.asarray(R[0, i]), d.xmat[b].reshape(3, 3), atol=1e-4)
            np.testing.assert_allclose(np.asarray(W[0, i]), vel[:3], atol=1e-3)
            np.testing.assert_allclose(np.asarray(V[0, i]), vel[3:], atol=1e-3)


def test_default_pose_stands_on_the_floor():
    m = build_scene()
    feet = [m.body(f"robot_{s}_ankle_roll_link").id for s in ("left", "right")]
    foot_geoms = [g for g in range(m.ngeom) if m.geom_bodyid[g] in feet and m.geom_contype[g] > 0]
    assert len(foot_geoms) == env.N_FOOT_GEOMS
    kin = VelKinematics(m, [m.body(b).name for b in feet])
    local, frame, radius = collider_points(m, foot_geoms, feet)
    qpos = np.zeros(m.nq, np.float32)
    qpos[2], qpos[3], qpos[7:] = env.DEFAULT_HEIGHT, 1.0, env.DEFAULT_Q
    S = unflatten(jnp.asarray(qpos[None]), jnp.zeros((1, m.nv)))
    P, R, _, _ = kin.forward_vel(*S)
    from roborigo_rl_jax.rot import mv3

    z = np.asarray((P[0, frame] + mv3(R[0, frame], local))[:, 2]) - radius
    assert abs(z.min()) < 0.001, z.min()  # the new URDF soles align with the recomputed default height


def test_rewards_and_amp_frame_shapes():
    N = 8
    k = jax.random.PRNGKey(0)
    S = (jnp.zeros((N, 3)).at[:, 2].set(env.DEFAULT_HEIGHT), jnp.tile(jnp.eye(3), (N, 1, 1)), jnp.zeros((N, 3)), jnp.zeros((N, 3)),
         jnp.tile(jnp.asarray(env.DEFAULT_Q), (N, 1)), jnp.zeros((N, env.J)))  # fmt: skip
    cmd = env.command(env.sample_cmd(k, N), S[1])
    frame = env.obs_frame(S, jnp.zeros((N, env.J)), cmd, k)
    assert frame.shape == (N, env.FRAME_DIM)
    kin = env.Kin(S[1], S[2], S[3], jnp.zeros((N, 2, 3)), jnp.zeros((N, 2)), S[0][:, 2])
    terms = env.reward_terms(S, S, kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), cmd, jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)),
                             jnp.zeros(N), jnp.asarray(np.stack([-np.ones(env.J), np.ones(env.J)], -1) * 3))  # fmt: skip
    assert set(terms) == set(env.TERMS)
    assert all(v.shape == (N,) and bool(jnp.isfinite(v).all()) for v in terms.values())
    assert float(terms["rise"].max()) == 0.0  # up: no rise penalty
    move_cmd = jnp.tile(jnp.asarray([.4, 0, 0]), (N, 1))
    q_soft = jnp.asarray(np.stack([-np.ones(env.J), np.ones(env.J)], -1) * 3)
    moving = env.reward_terms(S, S, kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), move_cmd,
                              jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N), q_soft)
    np.testing.assert_allclose(np.asarray(moving["posture"]), 1.0, rtol=1e-6)  # variable posture remains active while walking
    target_kin = kin._replace(foot_h=jnp.full((N, 2), env.FOOT_CLEARANCE), foot_v=jnp.ones((N, 2, 3)))
    at_target = env.reward_terms(S, S, target_kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), move_cmd,
                                 jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N), q_soft)
    np.testing.assert_allclose(np.asarray(at_target["foot_clearance"]), 0.0, atol=1e-7)
    low_kin = target_kin._replace(foot_h=jnp.zeros((N, 2)).at[0, 0].set(0.0),
                                  foot_v=jnp.zeros((N, 2, 3)).at[0, 0, 0].set(1.0))
    low = env.reward_terms(S, S, low_kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), move_cmd,
                           jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N), q_soft)
    np.testing.assert_allclose(np.asarray(low["foot_clearance"])[0], env.FOOT_CLEARANCE, rtol=1e-6)
    high_kin = low_kin._replace(foot_h=jnp.zeros((N, 2)).at[0, 0].set(env.FOOT_CLEARANCE + 0.02))
    high = env.reward_terms(S, S, high_kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), move_cmd,
                            jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N), q_soft)
    np.testing.assert_allclose(np.asarray(high["foot_clearance"])[0], 0.0, atol=1e-7)  # higher clearance is allowed
    adaptive_kin = target_kin._replace(foot_h=jnp.full((N, 2), 0.12))
    adaptive = env.reward_terms(S, S, adaptive_kin, jnp.zeros((N, env.J)), jnp.zeros((N, env.J)), move_cmd,
                                jnp.zeros(N, bool), jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N), q_soft,
                                clearance_target=jnp.full((N, 2), 0.12))
    np.testing.assert_allclose(np.asarray(adaptive["foot_clearance"]), 0.0, atol=1e-7)
    amp.use_wrists(True)
    f = amp.frame(S, jnp.zeros((N, 4, 3)))
    assert f.shape == (N, amp.FRAME_DIM) == (N, 60)
