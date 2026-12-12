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
    assert env.OBS_DIM == 296
    elbows = [env.DOF.index("left_elbow_pitch"), env.DOF.index("right_elbow_pitch")]
    np.testing.assert_allclose(env.DEFAULT_Q[elbows], [-0.60, 0.60])


def test_action_and_observation_delay_contract():
    action = jnp.ones((3, env.J))
    previous = 2 * jnp.ones((3, env.J))
    previous2 = 3 * jnp.ones((3, env.J))
    executed = env.action_with_delay(action, previous, jnp.asarray([0.0, 1.0, 2.0]), previous2)
    for row, value in enumerate((1, 2, 3)):
        np.testing.assert_allclose(np.asarray(executed[row]), value * np.ones(env.J), rtol=1e-6)
    # fractional delay is a real state: half a step is the mean of the two neighbouring requests
    half = env.action_with_delay(action, previous, jnp.asarray([0.5, 1.5, 0.25]), previous2)
    np.testing.assert_allclose(np.asarray(half[0]), 1.5 * np.ones(env.J), rtol=1e-6)
    np.testing.assert_allclose(np.asarray(half[1]), 2.5 * np.ones(env.J), rtol=1e-6)
    np.testing.assert_allclose(np.asarray(half[2]), 1.25 * np.ones(env.J), rtol=1e-6)

    previous = 5 * jnp.ones((3, env.FRAME_DIM))
    frame = 7 * jnp.ones((3, env.FRAME_DIM))
    packet = env.observation_with_delay(previous, frame, jnp.asarray([0.0, 1.0, 0.5]))
    for row, value in enumerate((7, 5, 6)):
        np.testing.assert_allclose(np.asarray(packet[row]), value * np.ones(env.FRAME_DIM), rtol=1e-6)
    reset = env.observation_with_delay(previous[:2], frame[:2], jnp.asarray([1.0, 1.0]), jnp.asarray([True, False]))
    np.testing.assert_allclose(np.asarray(reset[0]), 7 * np.ones(env.FRAME_DIM), rtol=1e-6)
    np.testing.assert_allclose(np.asarray(reset[1]), 5 * np.ones(env.FRAME_DIM), rtol=1e-6)
    assert env.OBS_DIM == 296


def test_v5arm_actuator_delay_uses_fixed_physics_substeps():
    target = jnp.ones((1, env.J))
    previous = 2 * target
    previous2 = 3 * target
    assert env.ACT_DELAY_LAG == (2, 8)
    lags = env.sample_act_delay(jax.random.PRNGKey(4), 512)
    assert lags.shape == (512, env.J)
    assert set(np.unique(lags)).issubset(set(range(2, 9)))
    lag_np = np.asarray(lags)
    for group in range(4):
        members = lag_np[:, env.ACT_DELAY_GROUP == group]
        np.testing.assert_array_equal(members, np.repeat(members[:, :1], members.shape[1], axis=1))
    assert any(len(np.unique(row)) > 1 for row in lag_np)
    for lag in range(2, 9):
        lag_array = jnp.full((1, env.J), lag, jnp.int32)
        executed = [env.target_with_actuator_delay(target, previous, previous2, lag_array, substep)
                    for substep in range(env.DECIMATION)]
        effective = env.effective_target_with_actuator_delay(target, previous, previous2, lag_array)
        np.testing.assert_allclose(np.asarray(jnp.mean(jnp.stack(executed), axis=0)), np.asarray(effective), rtol=1e-6)
        fresh = jnp.full((1,), 2, jnp.int32)
        fresh_effective = env.effective_target_with_actuator_delay(target, previous, previous2, lag_array, fresh)
        np.testing.assert_allclose(np.asarray(fresh_effective), np.asarray(target), rtol=1e-6)
        initial = jnp.ones((1,), jnp.int32)
        initial_substeps = [env.target_with_actuator_delay(target, previous, previous2, lag_array, substep, initial)
                            for substep in range(env.DECIMATION)]
        initial_effective = env.effective_target_with_actuator_delay(target, previous, previous2, lag_array, initial)
        np.testing.assert_allclose(np.asarray(jnp.mean(jnp.stack(initial_substeps), axis=0)),
                                   np.asarray(initial_effective), rtol=1e-6)
    np.testing.assert_allclose(env.PUSH_ROOT, (.5, .5, .4, .52, .52, .78))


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
    q = jnp.tile(jnp.asarray(env.POSTURE_Q), (N, 1))
    S = (jnp.zeros((N, 3)).at[:, 2].set(env.DEFAULT_HEIGHT), jnp.tile(jnp.eye(3), (N, 1, 1)), jnp.zeros((N, 3)), jnp.zeros((N, 3)),
         q, jnp.zeros((N, env.J)))
    cmd = env.command(env.sample_cmd(k, N), S[1])
    t0 = jnp.zeros((N,), jnp.int32)
    phase0, active0, phase_obs = env.gait_state(t0, cmd, jnp.zeros(N, bool))
    frame = env.obs_frame(S, jnp.zeros((N, env.J)), cmd, k, phase_obs=phase_obs)
    assert frame.shape == (N, env.FRAME_DIM) == (N, 74)
    foot_p = jnp.zeros((N, 2, 3))
    foot_up = jnp.tile(jnp.asarray([0., 0., 1.]), (N, 2, 1))
    foot_v = jnp.tile(jnp.asarray([[[1., 0., 0.], [0., 1., 0.]]]), (N, 1, 1))
    kin = env.Kin(S[1], S[2], S[3], foot_v, jnp.zeros((N, 2)), S[0][:, 2], foot_p, foot_up)
    zeros_a = jnp.zeros((N, env.J))
    contact = jnp.ones((N, 2))
    q_soft = jnp.asarray(np.stack([-np.ones(env.J), np.ones(env.J)], -1) * 3)

    def terms(c, k=kin, ph=phase0, ct=contact, fs=None, force=None, state=S, ctarget=env.FOOT_CLEARANCE, terrain=False, profile="weak"):
        return env.reward_terms(S, state, k, zeros_a, zeros_a, c, jnp.zeros(N, bool), jnp.zeros(N), ct,
                                jnp.zeros(N), q_soft, clearance_target=ctarget, footstep=fs, phase=ph, foot_force=force,
                                terrain_adaptive=terrain, terrain_rewards=profile)

    assert set(terms(cmd)) == set(env.TERMS)
    assert all(v.shape == (N,) and bool(jnp.isfinite(v).all()) for v in terms(cmd).values())
    assert float(terms(cmd)["rise"].max()) == 0.0
    move_cmd = jnp.tile(jnp.asarray([.4, 0, 0]), (N, 1))
    phase0, _, phase_obs = env.gait_state(t0, move_cmd, jnp.zeros(N, bool))
    np.testing.assert_allclose(np.asarray(phase_obs[0]), [0., 1.], atol=1e-6)
    terrain_phase, terrain_active, terrain_obs = env.gait_state(t0, move_cmd, jnp.zeros(N, bool))
    np.testing.assert_allclose(np.asarray(terrain_phase), np.asarray(phase0), atol=0)
    np.testing.assert_allclose(np.asarray(terrain_obs), np.asarray(phase_obs), atol=0)
    _, _, standing_phase = env.gait_state(t0, jnp.zeros((N, 3)), jnp.zeros(N, bool))
    np.testing.assert_allclose(np.asarray(standing_phase), 0., atol=1e-7)
    moving = terms(move_cmd)
    np.testing.assert_allclose(np.asarray(moving["posture"]), 1.0, rtol=1e-6)
    np.testing.assert_allclose(np.asarray(moving["foot_gait"]), 1.0, rtol=1e-6)  # scheduled double stance is legal
    fallen_qd = jnp.zeros((N, env.J)).at[:, [0, 6, 13, 17]].set(1.0)
    fallen_S = (S[0].at[:, 2].set(.1), S[1], S[2], S[3], S[4], fallen_qd)
    fallen_kin = kin._replace(base_h=jnp.full((N,), .1))
    fallen = terms(move_cmd, fallen_kin, phase0, state=fallen_S)
    np.testing.assert_allclose(np.asarray(fallen["arm_swing"]), 0.0, atol=1e-7)
    np.testing.assert_allclose(np.asarray(fallen["body_pitch_roll_ang_vel"]), 0.0, atol=1e-7)

    # Left mid-swing, right stance. The height target is 7.5 cm even if the left
    # foot is still in contact: contact can no longer bypass the clearance cost.
    phase = jnp.tile(jnp.asarray([.78, .28]), (N, 1))
    target_kin = kin._replace(foot_h=jnp.tile(jnp.asarray([.075, 0.]), (N, 1)))
    at_target = terms(move_cmd, target_kin, phase, jnp.tile(jnp.asarray([0., 1.]), (N, 1)))
    np.testing.assert_allclose(np.asarray(at_target["foot_clearance"]), 0.0, atol=1e-7)
    np.testing.assert_allclose(np.asarray(at_target["foot_gait"]), 1.0, rtol=1e-6)
    low_kin = target_kin._replace(foot_h=jnp.zeros((N, 2)))
    low = terms(move_cmd, low_kin, phase, contact)  # both planted: left still pays
    np.testing.assert_allclose(np.asarray(low["foot_clearance"]), 1.0, rtol=1e-6)
    np.testing.assert_allclose(np.asarray(low["foot_gait"]), .5, rtol=1e-6)
    high_kin = target_kin._replace(foot_h=jnp.tile(jnp.asarray([.095, 0.]), (N, 1)))
    high = terms(move_cmd, high_kin, phase, jnp.tile(jnp.asarray([0., 1.]), (N, 1)))
    np.testing.assert_allclose(np.asarray(high["foot_clearance"]), (.02 / .075) ** 2, rtol=1e-6)

    # Rough terrain restores cd846cb's one-sided, velocity-weighted shortfall.
    # Both feet move at unit planar speed in this fixture: (.12-.075)+(.04-.02)=.065.
    obstacle_target = jnp.tile(jnp.asarray([.12, .04]), (N, 1))
    obstacle_kin = kin._replace(foot_h=jnp.tile(jnp.asarray([.075, .02]), (N, 1)))
    rough = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True)
    np.testing.assert_allclose(np.asarray(rough["foot_clearance"]), .065, rtol=1e-6)
    above = terms(move_cmd, obstacle_kin._replace(foot_h=jnp.tile(jnp.asarray([.20, .08]), (N, 1))),
                  phase, ctarget=obstacle_target, terrain=True)
    np.testing.assert_allclose(np.asarray(above["foot_clearance"]), 0., atol=1e-7)
    # The full profile restores the 12450 obstacle-aware half-sine error rather
    # than the weak profile's unnormalized velocity-weighted shortfall.
    full = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True, profile="full")
    base_target = jnp.maximum(obstacle_target, env.FOOT_CLEARANCE)
    swing_progress = jnp.clip((phase - env.GAIT_STANCE) / (1.0 - env.GAIT_STANCE), 0.0, 1.0)
    swing = (phase >= env.GAIT_STANCE).astype(jnp.float32)
    rough_des = jnp.min(obstacle_kin.foot_h, axis=-1, keepdims=True) + base_target * jnp.sin(jnp.pi * swing_progress)
    expected_full = jnp.sum(jnp.square(jnp.clip((rough_des - obstacle_kin.foot_h) / base_target, min=0.0)) * swing, -1)
    np.testing.assert_allclose(np.asarray(full["foot_clearance"]), np.asarray(expected_full), rtol=1e-6)
    full_above = terms(move_cmd, obstacle_kin._replace(foot_h=jnp.tile(jnp.asarray([.20, .08]), (N, 1))),
                       phase, ctarget=obstacle_target, terrain=True, profile="full")
    np.testing.assert_allclose(np.asarray(full_above["foot_clearance"]), 0., atol=1e-7)
    split = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True,
                  profile="weak_weights_full_clearance")
    np.testing.assert_allclose(np.asarray(split["foot_clearance"]), np.asarray(full["foot_clearance"]), rtol=1e-6)
    split_above = terms(move_cmd, obstacle_kin._replace(foot_h=jnp.tile(jnp.asarray([.20, .08]), (N, 1))),
                        phase, ctarget=obstacle_target, terrain=True, profile="weak_weights_full_clearance")
    np.testing.assert_allclose(np.asarray(split_above["foot_clearance"]), 0., atol=1e-7)
    rough_weighted = env.weighted(rough, terrain_adaptive=True)
    split_weighted = env.weighted(split, terrain_adaptive=True, terrain_rewards="weak_weights_full_clearance")
    np.testing.assert_allclose(np.asarray(split_weighted["foot_clearance"]),
                               env.DT * -.25 * split["foot_clearance"], rtol=1e-6)
    np.testing.assert_allclose(np.asarray(rough_weighted["foot_clearance"]),
                               env.DT * -.25 * rough["foot_clearance"], rtol=1e-6)
    assert env.WEIGHTS["feet_air_time"] == 1.0
    assert env.WEIGHTS["phase_joint_reference"] == -.6
    assert env.WEIGHTS["foot_gait"] == .5
    assert env.WEIGHTS["action_rate"] == -.15
    assert env.WEIGHTS["joint_acc"] == -7.5e-7
    assert env.WEIGHTS["body_ang_vel"] == -.1
    assert env.WEIGHTS["body_pitch_roll_ang_vel"] == -1.0
    assert env.WEIGHTS["swing_foot_orientation"] == -1.5
    np.testing.assert_allclose(np.asarray(rough_weighted["action_rate"]), env.DT * -.01 * rough["action_rate"])
    action_rate = env.weighted(rough, terrain_adaptive=True, terrain_rewards="weak_full_action_rate")
    np.testing.assert_allclose(np.asarray(action_rate["action_rate"]), env.DT * -.15 * rough["action_rate"])
    np.testing.assert_allclose(np.asarray(action_rate["phase_joint_reference"]), env.DT * -.06 * rough["phase_joint_reference"])
    np.testing.assert_allclose(np.asarray(action_rate["foot_clearance"]), env.DT * -.25 * rough["foot_clearance"])
    action_clearance = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True,
                             profile="weak_full_action_rate")
    np.testing.assert_allclose(np.asarray(action_clearance["foot_clearance"]), np.asarray(rough["foot_clearance"]), rtol=1e-6)
    action_phase = env.weighted(rough, terrain_adaptive=True, terrain_rewards="weak_full_action_phase")
    np.testing.assert_allclose(np.asarray(action_phase["action_rate"]), env.DT * -.15 * rough["action_rate"])
    np.testing.assert_allclose(np.asarray(action_phase["phase_joint_reference"]), env.DT * -.6 * rough["phase_joint_reference"])
    np.testing.assert_allclose(np.asarray(action_phase["foot_gait"]), env.DT * .25 * rough["foot_gait"])
    phase_clearance = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True,
                            profile="weak_full_action_phase")
    np.testing.assert_allclose(np.asarray(phase_clearance["foot_clearance"]), np.asarray(rough["foot_clearance"]), rtol=1e-6)
    action_phase_gait = env.weighted(rough, terrain_adaptive=True, terrain_rewards="weak_full_action_phase_gait")
    np.testing.assert_allclose(np.asarray(action_phase_gait["action_rate"]), env.DT * -.15 * rough["action_rate"])
    np.testing.assert_allclose(np.asarray(action_phase_gait["phase_joint_reference"]), env.DT * -.6 * rough["phase_joint_reference"])
    np.testing.assert_allclose(np.asarray(action_phase_gait["foot_gait"]), env.DT * .5 * rough["foot_gait"])
    np.testing.assert_allclose(np.asarray(action_phase_gait["feet_air_time"]), env.DT * .20 * rough["feet_air_time"])
    np.testing.assert_allclose(np.asarray(action_phase_gait["foot_clearance"]), env.DT * -.25 * rough["foot_clearance"])
    phase_gait_clearance = terms(move_cmd, obstacle_kin, phase, ctarget=obstacle_target, terrain=True,
                                 profile="weak_full_action_phase_gait")
    np.testing.assert_allclose(np.asarray(phase_gait_clearance["foot_clearance"]), np.asarray(rough["foot_clearance"]), rtol=1e-6)
    np.testing.assert_allclose(np.asarray(rough_weighted["feet_air_time"]), env.DT * .20 * rough["feet_air_time"])
    np.testing.assert_allclose(np.asarray(rough_weighted["phase_joint_reference"]), env.DT * -.06 * rough["phase_joint_reference"])
    np.testing.assert_allclose(np.asarray(rough_weighted["body_pitch_roll_ang_vel"]), 0., atol=0)
    np.testing.assert_allclose(np.asarray(env.weighted(rough)["action_rate"]), env.DT * -.15 * rough["action_rate"])

    tilted_up = foot_up.at[:, 0, :].set(jnp.asarray([np.sin(.2), 0., np.cos(.2)]))
    tilted = terms(move_cmd, target_kin._replace(foot_up=tilted_up), phase, jnp.tile(jnp.asarray([0., 1.]), (N, 1)))
    np.testing.assert_allclose(np.asarray(tilted["swing_foot_orientation"]), 1 - np.cos(.2), rtol=1e-6)

    # Air time is a per-step single-stance duration reward; landing force is an
    # event, but MjLab still scales both by DT.
    fs = env.FootstepState(jnp.zeros((N, 2)), jnp.full((N, 2), .24),
                           jnp.tile(jnp.asarray([0., .24]), (N, 1)), jnp.tile(jnp.asarray([0., 1.]), (N, 1)))
    single = terms(move_cmd, target_kin, phase, jnp.tile(jnp.asarray([0., 1.]), (N, 1)), fs)
    np.testing.assert_allclose(np.asarray(single["feet_air_time"]), .26, rtol=1e-6)
    np.testing.assert_allclose(np.asarray(env.weighted(single)["feet_air_time"]), .0052, rtol=1e-6)
    landed = terms(move_cmd, target_kin, phase, contact, fs, jnp.tile(jnp.asarray([100., 0.]), (N, 1)))
    np.testing.assert_allclose(np.asarray(landed["feet_air_time"]), 0.0, atol=1e-7)
    np.testing.assert_allclose(np.asarray(landed["soft_landing"]), 100.0, rtol=1e-6)
    np.testing.assert_allclose(np.asarray(env.weighted(landed)["soft_landing"]), -.002, rtol=1e-6)

    # Phase joint reference is v5 posture + offset * sin(swing phase), averaged
    # over all six joints in stance as well as swing.
    stance_ref = terms(move_cmd, target_kin, jnp.tile(jnp.asarray([.28, .78]), (N, 1)))
    desired_offset = np.zeros(env.J, np.float32)
    desired_offset[[6, 9, 10]] = env.PHASE_JOINT_OFFSET[[6, 9, 10]]
    desired_q = jnp.tile(jnp.asarray(env.POSTURE_Q + desired_offset), (N, 1))
    desired_S = (S[0], S[1], S[2], S[3], desired_q, S[5])
    # Left is stance and right is mid-swing in this phase.
    ref = terms(move_cmd, target_kin, jnp.tile(jnp.asarray([.28, .78]), (N, 1)), state=desired_S)
    np.testing.assert_allclose(np.asarray(ref["phase_joint_reference"]), 0.0, atol=1e-6)
    assert float(stance_ref["phase_joint_reference"].min()) > 0.0

    # The source only limits maximum separation. Deployment additionally needs
    # a per-foot inner boundary and a directional thigh-roll constraint.
    nominal_y = foot_p.at[:, 0, 1].set(.095).at[:, 1, 1].set(-.095)
    nominal_kin = kin._replace(foot_p=nominal_y)
    nominal = terms(move_cmd, nominal_kin)
    np.testing.assert_allclose(np.asarray(nominal["feet_adduction"]), 0., atol=1e-7)
    inward_y = nominal_y.at[:, 0, 1].set(.055).at[:, 1, 1].set(-.035)
    inward = terms(move_cmd, nominal_kin._replace(foot_p=inward_y))
    np.testing.assert_allclose(np.asarray(inward["feet_adduction"]), 1.2, rtol=1e-6)
    inward_q = S[4].at[:, 1].set(-.10).at[:, 7].set(.10)
    inward_S = (S[0], S[1], S[2], S[3], inward_q, S[5])
    rolled = terms(move_cmd, nominal_kin, state=inward_S)
    np.testing.assert_allclose(np.asarray(rolled["thigh_adduction"]), 2.25, rtol=1e-6)
    outward_q = S[4].at[:, 1].set(.10).at[:, 7].set(-.10)
    outward_S = (S[0], S[1], S[2], S[3], outward_q, S[5])
    outward = terms(move_cmd, nominal_kin, state=outward_S)
    np.testing.assert_allclose(np.asarray(outward["thigh_adduction"]), 0., atol=1e-7)
    idle_inward = terms(jnp.zeros((N, 3)), nominal_kin._replace(foot_p=inward_y), state=inward_S)
    assert float(idle_inward["feet_adduction"].min()) > 0.
    assert float(idle_inward["thigh_adduction"].min()) > 0.
    np.testing.assert_allclose(np.asarray(fallen["feet_adduction"]), 0., atol=1e-7)
    np.testing.assert_allclose(np.asarray(fallen["thigh_adduction"]), 0., atol=1e-7)

    # Action-rate uses raw policy-action units, exactly like MjLab.
    ar = env.reward_terms(S, S, kin, jnp.ones((N, env.J)), zeros_a, move_cmd, jnp.zeros(N, bool), jnp.zeros(N),
                          contact, jnp.zeros(N), q_soft, phase=phase0)["action_rate"]
    np.testing.assert_allclose(np.asarray(ar), env.J, rtol=1e-6)
    idle = terms(jnp.zeros((N, 3)))
    np.testing.assert_allclose(np.asarray(idle["stand_still"]), 0.0, atol=1e-7)
    assert env.FOOT_CLEARANCE == .075 and env.WEIGHTS["foot_clearance"] == -2.5
    assert env.WEIGHTS["action_rate"] == -.15 and "foot_drag_low" not in env.TERMS
    amp.use_wrists(True)
    f = amp.frame(S, jnp.zeros((N, 4, 3)))
    assert f.shape == (N, amp.FRAME_DIM) == (N, 60)


def test_getup_power_penalty_is_per_joint_recovery_only_and_dt_scaled():
    N = 2
    q = jnp.tile(jnp.asarray(env.DEFAULT_Q), (N, 1))
    qd = jnp.zeros((N, env.J)).at[:, 0].set(jnp.asarray([8.0, -8.0]))
    S = (jnp.zeros((N, 3)).at[:, 2].set(env.DEFAULT_HEIGHT), jnp.tile(jnp.eye(3), (N, 1, 1)),
         jnp.zeros((N, 3)), jnp.zeros((N, 3)), q, qd)
    kin = env.Kin(S[1], S[2], S[3], jnp.zeros((N, 2, 3)), jnp.zeros((N, 2)), S[0][:, 2],
                  jnp.zeros((N, 2, 3)), jnp.tile(jnp.asarray([0., 0., 1.]), (N, 2, 1)))
    zeros_a = jnp.zeros((N, env.J))
    target = q + jnp.sign(qd) * 10.0
    recovering = jnp.asarray([True, False])
    terms = env.reward_terms(S, S, kin, zeros_a, zeros_a, jnp.zeros((N, 3)), recovering, jnp.zeros(N),
                             jnp.ones((N, 2)), jnp.zeros(N),
                             jnp.asarray(np.stack([-np.ones(env.J), np.ones(env.J)], -1) * 3),
                             phase=jnp.zeros((N, 2)), target=target)
    tau = env.actuator_torque(q, qd, target)
    power_ratio = jnp.abs(tau * qd) / jnp.asarray(env.RATED_POWER)
    expected = jnp.sum(jax.nn.relu(power_ratio - 1.0), axis=-1)
    assert env.TERMS[-1] == "getup_energy" and env.WEIGHTS["getup_energy"] == -.05
    np.testing.assert_allclose(env.RATED_POWER, env.RATED_EFFORT * env.RATED_SPEED, rtol=1e-6)
    assert float(power_ratio[0, 0]) > 1.0 and float(expected[0]) > 0.0
    np.testing.assert_allclose(np.asarray(terms["getup_energy"]), np.asarray(expected * jnp.asarray([1., 0.])), rtol=1e-6)
    np.testing.assert_allclose(np.asarray(env.weighted(terms)["getup_energy"]),
                               env.DT * -.05 * terms["getup_energy"], rtol=1e-6)
    assert float(env.weighted(terms)["getup_energy"][0]) < 0.0
    assert float(terms["getup_energy"][1]) == 0.0

    # Below each motor's own rating, and at zero speed, there is no power penalty.
    safe_qd = jnp.zeros_like(qd)
    stopped = env.reward_terms(S[:5] + (safe_qd,), S, kin, zeros_a, zeros_a, jnp.zeros((N, 3)),
                               recovering, jnp.zeros(N), jnp.ones((N, 2)), jnp.zeros(N),
                               jnp.asarray(np.stack([-np.ones(env.J), np.ones(env.J)], -1) * 3),
                               phase=jnp.zeros((N, 2)), target=q)
    np.testing.assert_allclose(np.asarray(stopped["getup_energy"]), 0.0, atol=1e-7)
