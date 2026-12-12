"""RoboRigo velocity-tracking and get-up environment as pure JAX functions shared by simulation and imagination.

RoboRigo RL JAX's collection, commands, observations, rewards, termination and recovery formulas are retained. Only the robot interface is
replaced: 21 RoboRigo joints, its measured/default pose, PD/action scaling and effort/friction parameters, root height and body geometry.
RoboRigo has no wrist joints, so the G1-only wrist-pose regularizer has no corresponding term here.

A state is S = (p, R, v, w, q, qd): base_link position and rotation (body to world), the base origin's world linear velocity, world
angular velocity, and joint positions and velocities in DOF order.
"""

from __future__ import annotations

import math
from typing import NamedTuple

import jax
import jax.numpy as jnp
import numpy as np

from .rot import mv3, tr3

# ------------------------------------------------------------------ robot
DOF = ("left_thigh_pitch", "left_thigh_roll", "left_thigh_yaw", "left_knee", "left_ankle_pitch", "left_ankle_roll",
       "right_thigh_pitch", "right_thigh_roll", "right_thigh_yaw", "right_knee", "right_ankle_pitch", "right_ankle_roll",
       "torso", "left_arm_pitch", "left_arm_roll", "left_arm_yaw", "left_elbow_pitch",
       "right_arm_pitch", "right_arm_roll", "right_arm_yaw", "right_elbow_pitch")  # fmt: skip
J = len(DOF)
SIM_DT, DECIMATION = 0.005, 4
DT = SIM_DT * DECIMATION  # 50 Hz
EPISODE_S = 20.0
MAX_EPISODE = math.ceil(EPISODE_S / DT)  # 1000 steps; time-out once the counter reaches it


def _group(name):
    if any(k in name for k in ("thigh_pitch", "thigh_roll", "knee")):
        return "leg"
    if "ankle" in name:
        return "ankle"
    if "thigh_yaw" in name or name == "torso":
        return "lateral"
    return "arm"


# RoboRigo actuator snapshot plus the authoritative output-shaft 10/25 N.m module specifications.
# Peak torque is held through 100 rpm, then decays linearly to zero at the specified output-side no-load speed.
# Rated torque/speed remain continuous-operation references rather than an additional hard clip. Do not infer the
# output-side no-load speed from the 25 N.m motor-side 9477 rpm table entry: the authoritative V3.11 value is 170 rpm.
_M = {
    "leg": (0.02649, 25.0, 100.0, 3.0, 0.125, 0.51, 0.0432),
    "lateral": (0.0067367, 10.0, 80.0, 2.5, 0.0625, 0.146, 0.0306),
    "ankle": (0.0067367, 10.0, 40.0, 1.5, 0.25, 0.146, 0.0306),
    "arm": (0.0067367, 10.0, 30.0, 1.2, 0.0833333, 0.146, 0.0306),
}
_P = np.asarray([_M[_group(n)] for n in DOF], np.float64)
ARMATURE, EFFORT, KP, KD, ACTION_SCALE, FS, FD = (_P[:, i].astype(np.float32) for i in range(7))
RATED_EFFORT = np.array([7.0 if _group(n) == "leg" else 3.75 for n in DOF], np.float32)
RPM = 2 * math.pi / 60
PEAK_SPEED = np.full(J, 100.0 * RPM, np.float32)
RATED_SPEED = np.full(J, 120.0 * RPM, np.float32)
RATED_POWER = RATED_EFFORT * RATED_SPEED  # output-side continuous mechanical power: 88 W / 47 W per joint
NO_LOAD_SPEED = np.array([(170.0 if _group(n) == "leg" else 210.0) * RPM for n in DOF], np.float32)
VELOCITY_LIMIT = np.array([min(12.0 if "ankle" in n else float("inf"), float(RATED_SPEED[i])) for i, n in enumerate(DOF)], np.float32)
X1, X2 = PEAK_SPEED, NO_LOAD_SPEED
Y1, Y2 = EFFORT.copy(), EFFORT.copy()
VA = 0.01  # rad/s at which the static friction is fully active

# v5arm-compatible domain randomization. The torso range is deliberately narrowed
# to 0.8..1.2 by the current task; all other DR ranges follow v5arm_s42.
TORSO_MASS_SCALE = (0.80, 1.20)
DYNAMICS_CONTEXT_DIM = 12  # foot mu, torso CoM xyz, torso mass (twice), then six constant unit scales

_DEFAULT = {"left_thigh_pitch": -0.10, "left_thigh_roll": -0.02, "left_knee": 0.30, "left_ankle_pitch": -0.20,
            "left_ankle_roll": 0.025, "right_thigh_pitch": 0.10, "right_thigh_roll": 0.02, "right_knee": -0.30,
            "right_ankle_pitch": 0.20, "right_ankle_roll": -0.025, "left_arm_pitch": -0.15, "left_arm_roll": 0.05,
            "left_elbow_pitch": -0.60, "right_arm_pitch": 0.15, "right_arm_roll": -0.05,
            "right_elbow_pitch": 0.60}
DEFAULT_Q = np.asarray([_DEFAULT.get(n, 0.0) for n in DOF], np.float32)
DEFAULT_HEIGHT = 0.38018480287871786  # sole-aligned base height of the new URDF at DEFAULT_Q
SOFT_LIMIT = 0.9  # soft joint limits: this share of each joint's range, around its middle
# Student-Gen3 v5 variable-posture contract. The leg joint order and axes match
# exactly; arm reference angles remain in this XML's encoder convention.
POSTURE_STD = np.array([.35, .15, .15, .40, .15, .10] * 2 + [.10] + [.40, .20, .20, .20] * 2, np.float32)
POSTURE_WALK_STD = POSTURE_STD  # compatibility alias for analysis tools
POSTURE_RUN_STD = np.array([.50, .25, .25, .50, .25, .10] * 2 + [.15] + [.45, .30, .30, .30] * 2, np.float32)
POSTURE_STAND_STD = np.full(J, .05, np.float32)
GAIT_Q = np.array([-.22, 0, 0, .45, -.23, 0, .22, 0, 0, -.45, .23, 0, 0,
                   DEFAULT_Q[13], DEFAULT_Q[14], DEFAULT_Q[15], DEFAULT_Q[16],
                   DEFAULT_Q[17], DEFAULT_Q[18], DEFAULT_Q[19], DEFAULT_Q[20]], np.float32)
V5_POSTURE_OFFSET = np.array([-.0758, 0, 0, 0, .0322, 0, .0758, 0, 0, 0, -.0322, 0,
                              0, 0, 0, 0, 0, 0, 0, 0, 0], np.float32)
PHASE_JOINT_OFFSET = np.array([-.12, 0, 0, .4, -.28, 0, .12, 0, 0, -.4, .28, 0,
                               0, 0, 0, 0, 0, 0, 0, 0, 0], np.float32)
POSTURE_Q = GAIT_Q + V5_POSTURE_OFFSET
PHASE_JOINT_IDS = np.array([0, 3, 4, 6, 9, 10], np.int32)
PHASE_JOINT_STD = np.array([.10, .09, .10, .10, .09, .10], np.float32)
GAIT_PERIOD = .6
GAIT_OFFSETS = np.array([0., .5], np.float32)
GAIT_STANCE = .56
FOOT_AIR_TARGET = .26
FOOT_LATERAL_MAX = .17
FOOT_LATERAL_TARGET = np.array([.095, -.095], np.float32)
FOOT_LATERAL_TOL = .04
# Deployment correction: keep each foot on its own side while upright.  The
# nominal stand is about +/-0.09 m; 0.075 m leaves room for natural stepping
# without permitting the measured 0.03--0.06 m inward placements.
FOOT_INNER_MIN = .075
THIGH_ADDUCT_LIMIT = .04  # default is left -0.02 / right +0.02 rad
ARM_AMP_BASE = .08
ARM_AMP_GAIN = .40
ARM_AMP_MAX = .30
ARM_SIGMA = .12


def joint_target(a, bias):
    """The PD law's joint target of raw actions a: q0 + scale a, minus the encoder bias (the joint settles off the commanded target by
    the bias)."""
    return DEFAULT_Q + ACTION_SCALE * a - bias


class ActuatorParams(NamedTuple):
    """Per-world actuator parameters; every leaf is (..., J) in DOF order."""

    kp: jnp.ndarray
    kd: jnp.ndarray
    effort: jnp.ndarray
    fs: jnp.ndarray
    fd: jnp.ndarray


def _actuator_value(p, name, default):
    return default if p is None else getattr(p, name)


def torque_limit(qd, p=None):
    """Symmetric speed-dependent peak torque, independent of the requested torque's sign."""
    lim = _actuator_value(p, "effort", EFFORT)
    slope = jnp.clip(-lim / jnp.maximum(X2 - X1, 1e-6) * (jnp.abs(qd) - X1) + lim, 0.0, None)
    return jnp.where(jnp.abs(qd) < X1, lim, slope)


def actuator_torque(q, qd, target, p=None):
    """PD request, speed-dependent peak clipping, then Coulomb/viscous output-shaft friction."""
    kp = _actuator_value(p, "kp", KP)
    kd = _actuator_value(p, "kd", KD)
    fs = _actuator_value(p, "fs", FS)
    fd = _actuator_value(p, "fd", FD)
    tau = kp * (target - q) - kd * qd
    lim = torque_limit(qd, p)
    tau = jnp.clip(tau, -lim, lim)
    return tau - (fs * jnp.tanh(qd / VA) + fd * qd)


def actuator_ctrl(q, qd, target, p=None):
    """Position-actuator control yielding `actuator_torque` under MuJoCo's affine gain/bias."""
    kp = _actuator_value(p, "kp", KP)
    kd = _actuator_value(p, "kd", KD)
    return q + (actuator_torque(q, qd, target, p) + kd * qd) / kp


# ------------------------------------------------------------------ commands (RoboRigo RL JAX's UniformVelocityCommand state machine)
# The replacement motion bank must cover these commands; wider commands without matching demonstrations do not create coverage.
CMD_RANGE = np.asarray([[-0.8, 0.8], [-0.6, 0.6], [-0.8, 0.8]], np.float32)  # vx/vy (m/s), yaw rate (rad/s)
# Speed curriculum multipliers for vx, vy, wz. The final row keeps the actuator/footstep-safe command envelope above.
SPEED_STAGES = np.asarray([[0.35, 0.25, 0.35], [0.65, 0.45, 0.65], [0.85, 0.55, 0.85], [1.0, 1.0, 1.0]], np.float32)
# Conservative terrain caps derived from the new URDF's standing height, 4 cm swing clearance and the short leg links.
# These are the intended physical limits; the current Warp/world-model flat-ground build exposes them as stage metadata.
TERRAIN_CAPS = {"noise_height": 0.02, "noise_wavelength": 0.30, "box_height": 0.05, "box_size": (0.08, 0.08),
                "stair_height": 0.04, "stair_tread": 0.15, "slope_deg": 10.0}
HEADING_RANGE = (-math.pi / 2, math.pi / 2)  # world heading targets
REL_STANDING, REL_HEADING = 0.05, 0.25
HEADING_K = 0.5  # heading control stiffness
RESAMPLE_S = (3.0, 8.0)


class Cmd(NamedTuple):
    vel: jax.Array  # (N, 3) drawn vx, vy, wz (body frame)
    heading: jax.Array  # (N,) world heading target of a heading env
    is_heading: jax.Array  # (N,) bool: wz follows the heading target
    is_standing: jax.Array  # (N,) bool: the command is zero
    time_left: jax.Array  # (N,) seconds until the next draw
    scale: jax.Array  # (3,) active vx, vy, wz curriculum multipliers


def sample_cmd(key, n, scale=None) -> Cmd:
    k = jax.random.split(key, 5)
    scale = jnp.ones(3, jnp.float32) if scale is None else jnp.asarray(scale, jnp.float32)
    bounds = CMD_RANGE * scale[:, None]
    vel = jax.random.uniform(k[0], (n, 3), minval=bounds[:, 0], maxval=bounds[:, 1])
    heading = jax.random.uniform(k[1], (n,), minval=HEADING_RANGE[0], maxval=HEADING_RANGE[1])
    return Cmd(vel, heading, jax.random.uniform(k[2], (n,)) <= REL_HEADING, jax.random.uniform(k[3], (n,)) <= REL_STANDING,
               jax.random.uniform(k[4], (n,), minval=RESAMPLE_S[0], maxval=RESAMPLE_S[1]), scale)  # fmt: skip


def where_cmd(mask, a: Cmd, b: Cmd) -> Cmd:
    fields = []
    for x, y in zip(a, b):
        if not x.ndim:
            fields.append(x)
        elif x.ndim == 2 or x.shape == mask.shape:
            fields.append(jnp.where(mask[:, None] if x.ndim == 2 else mask, x, y))
        else:
            fields.append(x)
    return Cmd(*fields)


def curriculum_level(stats) -> int:
    """0 flat/low-speed, 1 medium speed/light terrain, 2 high speed/medium terrain, 3 full speed/capped terrain.

    Gates use survival (`up_frac`), episode length and average task reward; the physical terrain caps remain in
    TERRAIN_CAPS until obstacle geometry is enabled in the simulator and imagination.
    """
    reward, up, ep_len = float(stats.get("reward", 0.0)), float(stats.get("up_frac", 0.0)), float(stats.get("ep_len", 0.0))
    if up < 0.90 or ep_len < 700 or reward < 0.008:
        return 0
    if up < 0.95 or ep_len < 850 or reward < 0.015:
        return 1
    if up < 0.97 or ep_len < 920 or reward < 0.020:
        return 2
    return 3


def heading(R):
    """The world heading of a body of rotation R (the yaw of its x axis)."""
    return jnp.arctan2(R[..., 1, 0], R[..., 0, 0])


def command(c: Cmd, R):
    """The command the policy observes (N, 3): the drawn one, with wz = clip(0.5 wrap(heading target - heading)) in heading envs, and zero
    in standing envs."""
    err = c.heading - heading(R)
    err = jnp.arctan2(jnp.sin(err), jnp.cos(err))
    wz_hd = jnp.clip(HEADING_K * err, c.scale[2] * CMD_RANGE[2, 0], c.scale[2] * CMD_RANGE[2, 1])
    wz = jnp.where(c.is_heading, wz_hd, c.vel[:, 2])
    out = jnp.concatenate((c.vel[:, :2], wz[:, None]), -1)
    return jnp.where(c.is_standing[:, None], 0.0, out)


def tick(c: Cmd, key) -> Cmd:
    """One policy step of the command term: time_left -= dt, then a fresh draw where it ran out."""
    c = c._replace(time_left=c.time_left - DT)
    return where_cmd(c.time_left <= 0.0, sample_cmd(key, c.vel.shape[0], c.scale), c)


# ------------------------------------------------------------------ observations (4 frames, time-major)
HIST = 4
FRAME_DIM = 3 + 3 + 3 + 2 + 3 * J  # gyro, gravity, command, phase sin/cos, q-q0, qd, last action
OBS_DIM = HIST * FRAME_DIM  # 296 for the Gen3-aligned contract
_NOISE = np.concatenate([np.full(3, 0.2), np.full(3, 0.05), np.zeros(5), np.full(J, 0.01), np.full(J, 1.5), np.zeros(J)]).astype(np.float32)
DELAY_SLICES = (slice(0, 3), slice(3, 6), slice(11, 11 + J), slice(11 + J, 11 + 2 * J))
DELAY_UPDATE_PERIOD = 50
DELAY_HOLD_PROB = 0.8
GYRO_LPF_ALPHA = 0.5


def gait_state(t, cmd, recovering):
    """Full Gen3 scheduled phase and actor observation on both flat and rough terrain.

    The clock never slows at low speed. Standing and not-yet-recovered episodes
    hide phase, but terrain never masks these channels or weakens their reward.
    """
    moving = jnp.linalg.norm(cmd[:, :2], axis=-1) + jnp.abs(cmd[:, 2]) > .1
    active = moving & ~recovering
    phase = (t[:, None].astype(jnp.float32) * DT / GAIT_PERIOD + GAIT_OFFSETS) % 1.0
    base_phase = (t.astype(jnp.float32) * DT / GAIT_PERIOD) % 1.0
    angle = 2 * jnp.pi * base_phase
    obs = jnp.stack((jnp.sin(angle), jnp.cos(angle)), -1)
    # The source observation uses the norm of the full three-dimensional command;
    # its reward gates use ||xy|| + |yaw|. They differ only around the 0.1 threshold.
    obs_active = (jnp.linalg.norm(cmd, axis=-1) >= .1) & ~recovering
    return phase, active, jnp.where(obs_active[:, None], obs, 0.0)


def obs_frame(S, a_last, cmd, key=None, phase_obs=None, gyro=None, q_bias=None):
    """One 74-D actor frame with v5arm filtering, encoder bias and active Gen3 phase channels."""
    _, R, _, w, q, qd = S
    gyro = mv3(tr3(R), w) if gyro is None else gyro
    q = q if q_bias is None else q + q_bias
    if phase_obs is None:
        phase_obs = jnp.zeros((q.shape[0], 2), jnp.float32)
    x = jnp.concatenate((gyro, -R[..., 2, :], cmd, phase_obs, q - DEFAULT_Q, qd, a_last), -1)
    if key is not None:
        x = x + _NOISE * jax.random.uniform(key, x.shape, minval=-1.0, maxval=1.0)
    return x


def sample_delay(key, n):
    """Candidate 0/1/2-step Actor lags for gyro, gravity, joint position and joint velocity."""
    return jax.random.randint(key, (n, len(DELAY_SLICES)), 0, 3).astype(jnp.int32)


def sample_delay_phase(key, n):
    """Independent phase offset of each environment and sensor-group DelayBuffer."""
    return jax.random.randint(key, (n, len(DELAY_SLICES)), 0, DELAY_UPDATE_PERIOD).astype(jnp.int32)


def update_delay(key, delay, phase, t, active=True):
    """Match DelayBuffer: reset lag is zero; refresh at (step + random phase) % 50 == 0, holding with probability 0.8."""
    k_hold, k_new = jax.random.split(key)
    active = jnp.broadcast_to(jnp.asarray(active, bool), (delay.shape[0],))
    update = active[:, None] & (((t[:, None] + phase) % DELAY_UPDATE_PERIOD) == 0)
    update &= jax.random.uniform(k_hold, delay.shape) >= DELAY_HOLD_PROB
    new = jax.random.randint(k_new, delay.shape, 0, 3).astype(jnp.int32)
    return jnp.where(update, new, delay)


def delay_frame(raw, raw_hist, delay):
    """Delay sensor groups independently; command, Gen3 phase and last action stay current."""
    groups = []
    for i, sl in enumerate(DELAY_SLICES):
        d = delay[..., i]
        groups.append(jnp.where((d == 0)[..., None], raw[..., sl],
                                jnp.where((d == 1)[..., None], raw_hist[..., 0, sl], raw_hist[..., 1, sl])))
    return jnp.concatenate((groups[0], groups[1], raw[..., 6:11], groups[2], groups[3], raw[..., 11 + 2 * J:]), -1)


def push_raw(raw_hist, raw, fresh=None):
    rolled = jnp.concatenate((raw[..., None, :], raw_hist[..., :1, :]), -2)
    if fresh is None:
        return rolled
    return jnp.where(fresh[:, None, None], jnp.tile(raw[..., None, :], (1, 2, 1)), rolled)


def push_frame(hist, frame, fresh=None):
    """The history (N, HIST * FRAME_DIM) with `frame` appended; where `fresh`, every slot is the frame (backfilled after a reset)."""
    rolled = jnp.concatenate((hist[:, FRAME_DIM:], frame), -1)
    if fresh is None:
        return rolled
    return jnp.where(fresh[:, None], jnp.tile(frame, (1, HIST)), rolled)


def action_with_delay(action, previous, delay, previous2=None):
    """Fractional delay in policy steps (0..2), interpolating current, previous and second-previous requests."""
    older = previous if previous2 is None else previous2
    d = jnp.asarray(delay, jnp.float32)
    if d.ndim == action.ndim - 1:
        d = d[..., None]
    w0 = jnp.clip(1.0 - d, 0.0, 1.0)
    w1 = jnp.clip(d, 0.0, 1.0) - jnp.clip(d - 1.0, 0.0, 1.0)
    w2 = jnp.clip(d - 1.0, 0.0, 1.0)
    return w0 * action + w1 * previous + w2 * older


# v5Arm actuator command delay: 2..8 physics timesteps (10..40 ms), one fixed
# lag per environment and episode (delay_hold_prob=1, delay_update_period=0).
ACT_DELAY_LAG = (2, 8)
# Exact v5arm actuator regex groups, in the current robot's DOF order:
# 0 thigh pitch/yaw + knees, 1 thigh roll, 2 ankles, 3 torso + arms.
# Each group has one fixed lag per environment and episode.
def _act_delay_group(name):
    if any(k in name for k in ("thigh_pitch", "thigh_yaw", "knee")):
        return 0
    if "thigh_roll" in name:
        return 1
    if "ankle" in name:
        return 2
    return 3


ACT_DELAY_GROUP = np.asarray([_act_delay_group(name) for name in DOF], np.int32)


def sample_act_delay(key, n):
    groups = jax.random.randint(key, (n, 4), ACT_DELAY_LAG[0], ACT_DELAY_LAG[1] + 1).astype(jnp.int32)
    return groups[:, jnp.asarray(ACT_DELAY_GROUP)]


def target_with_actuator_delay(target, previous, previous2, lag, substep, fresh=None):
    """One 5 ms append/compute of the reference DelayBuffer.

    `fresh` is the number of initial policy steps whose history is not full yet:
    2 backfills the reset command, 1 clamps to the first two policy targets, and
    0 is the steady two-policy-history approximation. The lag is fixed per group
    and episode and is shared by position, velocity and effort setpoints.
    """
    age = lag - substep
    steady = jnp.where(age <= 0, target, jnp.where(age <= DECIMATION, previous, previous2))
    if fresh is None:
        return steady
    initial = jnp.where(age <= 0, target, previous)
    delayed = jnp.where((fresh == 1)[:, None], initial, steady)
    return jnp.where((fresh >= 2)[:, None], target, delayed)


def effective_target_with_actuator_delay(target, previous, previous2, lag, fresh=None):
    """Exact four-substep mean of `target_with_actuator_delay`, used by the world model."""
    steady = action_with_delay(target, previous, lag.astype(jnp.float32) / DECIMATION, previous2)
    if fresh is None:
        return steady
    initial = action_with_delay(target, previous, jnp.minimum(lag, DECIMATION).astype(jnp.float32) / DECIMATION, previous)
    effective = jnp.where((fresh == 1)[:, None], initial, steady)
    return jnp.where((fresh >= 2)[:, None], target, effective)


def observation_with_delay(previous_frame, frame, delay, reset=None, previous2=None):
    """Fractional observation delay in policy steps (0..1 here): the packet is blended between the current and the previous frame;
    resets always backfill from the new episode's current frame."""
    older = previous_frame if previous2 is None else previous2
    d = jnp.asarray(delay, jnp.float32)[:, None]
    w0 = jnp.clip(1.0 - d, 0.0, 1.0)
    w1 = jnp.clip(d, 0.0, 1.0) - jnp.clip(d - 1.0, 0.0, 1.0)
    packet = w0 * frame + w1 * (previous_frame if previous2 is None else older)
    return packet if reset is None else jnp.where(reset[:, None], frame, packet)


# ------------------------------------------------------------------ terminations and get-up recovery
# A robot that is up (or has been up in this episode) is ended by a net contact force above 1 N on a termination body. A robot that
# starts down (a get-up reset) is not ended by contact, is given GETUP_S to rise, and is penalized for being low and tilted until it has
# been up.
# Height thresholds scale with the active robot model's default standing height.
UP_HEIGHT, UP_TILT = 0.6 * DEFAULT_HEIGHT / 0.78, 0.3  # "up": base height and tilt; about 0.292 m and 45 degrees
GETUP_S = 5.0
GETUP_STEPS = int(GETUP_S / DT)
CONTACT_FORCE = 1.0  # N
# base, hips, shoulders, torso and arm ends: the RoboRigo analogues of RoboRigo RL JAX's termination bodies. Feet, knees and shins are excluded.
TERMINATION_BODIES = ("base_link", "left_thigh_roll_link", "left_thigh_yaw_link", "right_thigh_roll_link", "right_thigh_yaw_link",
                      "left_arm_yaw_link", "right_arm_yaw_link", "torso_link", "left_elbow_pitch_link", "right_elbow_pitch_link")  # fmt: skip


def is_up(height, R):
    return (height > UP_HEIGHT) & (1 - R[..., 2, 2] < UP_TILT)


def soft_up(height, R):
    """Smooth version of is_up (the gradient of the get-up deadline in imagination)."""
    return jax.nn.sigmoid((height - UP_HEIGHT) / 0.02) * jax.nn.sigmoid((UP_TILT - (1 - R[..., 2, 2])) / 0.04)


# ------------------------------------------------------------------ pushes and shoves
PUSH_INTERVAL = (5.0, 6.0)  # v5arm: one six-axis root-velocity increment every 5--6 s
PUSH_ROOT = (0.5, 0.5, 0.4, 0.52, 0.52, 0.78)  # world vx/vy/vz and wx/wy/wz maxima
SHOVE_ROOT = (1.0, 1.0, 0.0, 1.0, 1.0, 1.5)  # separate reset shove; unchanged by periodic-push alignment
SHOVE_JOINT = 1.0  # ... and U[-1, 1] rad/s to every joint velocity


# ------------------------------------------------------------------ Student-Gen3 v5 rewards (all weighted terms are DT-scaled)
WEIGHTS = {
    "track_lin": 2.0, "track_ang": 1.5, "body_orientation": -1.5, "posture": 1.0,
    "action_rate": -0.15, "joint_acc": -7.5e-7, "joint_limits": -10.0,
    "foot_gait": .5, "foot_clearance": -2.5, "foot_slip": -.25,
    "soft_landing": -.001, "stand_still": -1.0, "body_ang_vel": -.1,
    "body_pitch_roll_ang_vel": -1.0, "phase_joint_reference": -.6,
    "feet_air_time": 1.0, "swing_foot_orientation": -1.5,
    "feet_lateral_distance": -.25, "swing_lateral_path": -.2,
    "arm_swing": 0.0,  # stage 2: restore the source +0.8 only after stable walking
    # Additional recovery and simulator-safety terms; no locomotion AMP is mixed in.
    "rise": -1.0, "self_collision": -.1, "termination": -200.0,
    # Append deployment corrections so all previous reward-part indices remain
    # stable in old logs/checkpoints.  They do not change the actor observation.
    "feet_adduction": -2.0, "thigh_adduction": -.5,
    # Recovery-only per-joint power-limit violation; normal locomotion pays zero.
    "getup_energy": -.05,
}
# cd846cb-style rough-terrain priors: flat keeps the full Gen3 objective, while
# obstacles may require early/late contacts, torso motion and non-nominal knees.
ROUGH_WEIGHTS = {
    "action_rate": -.01,
    "body_ang_vel": 0.0,
    "body_pitch_roll_ang_vel": 0.0,
    "foot_gait": .25,
    "foot_clearance": -.25,
    "feet_air_time": .20,
    "phase_joint_reference": -.06,
    "swing_foot_orientation": 0.0,
}
WRIST_IDX = tuple(i for i, n in enumerate(DOF) if "wrist" in n)
TERMS = tuple(WEIGHTS)
TRACK_LIN_STD = .35
TRACK_ANG_STD = 2 ** -.5
FOOT_CLEARANCE = .075
RISE_HEIGHT = .75 * DEFAULT_HEIGHT / .78
# MjLab scales every reward term by the control-step DT, including contact events.


class FootstepState(NamedTuple):
    """Per-foot air/contact durations, reset between episodes and shared by real and imagined rollouts."""

    peak: jax.Array  # (N, 2) retained for rollout/evaluation diagnostics
    air: jax.Array  # (N, 2) current uninterrupted airborne time, seconds
    contact_time: jax.Array  # (N, 2) current uninterrupted contact time, seconds
    prev_contact: jax.Array  # (N, 2) hard contact at the preceding policy step


def footstep_step(state: FootstepState, foot_h, contact):
    """Mirror MjLab's per-foot air/contact-time bookkeeping at the control rate."""
    hard = (contact >= 0.5).astype(jnp.float32)
    airborne = 1.0 - hard
    air1 = airborne * (state.air + DT)
    contact1 = hard * (state.contact_time + DT)
    # ContactSensor.compute_first_contact: currently in contact and the current
    # contact phase is no longer than one control interval. No 0.25 s minimum.
    first_contact = hard * (contact1 < DT + 1e-6)
    peak1 = airborne * jnp.maximum(state.peak, foot_h)
    return FootstepState(peak1, air1, contact1, hard), first_contact, air1


class Kin(NamedTuple):
    """The frames the rewards read, filled by the same differentiable FK in sim and imagination."""

    torso_R: jax.Array
    torso_v: jax.Array
    torso_w: jax.Array
    foot_v: jax.Array
    foot_h: jax.Array
    base_h: jax.Array
    foot_p: jax.Array | None = None  # foot sites relative to pelvis, expressed in pelvis frame
    foot_up: jax.Array | None = None  # world sole normals, (N, 2, 3)


def reward_terms(S0, S1, kin: Kin, a, a_prev, cmd, recovering, terminated, contact, collisions, q_soft,
                 clearance_target=FOOT_CLEARANCE, footstep: FootstepState | None = None, phase=None,
                 foot_force=None, terrain_adaptive=False, target=None, terrain_rewards="weak"):
    """Student-Gen3 v5 reward semantics, with recovery terms gated separately.

    phase is the scheduled (left,right) phase in [0,1), not contact-derived swing.
    foot_force is the real net contact-force magnitude per foot; imagination passes
    zero because its contact model has no force channel. Other terms share logic.
    terrain_adaptive consumes the course's per-foot obstacle clearance instead of
    the flat-ground half-sine target. ``terrain_rewards=weak`` uses the R01/R02
    velocity-weighted shortfall and leaves excess clearance free; ``full``
    restores the 12450 normalized half-sine shortfall and full Gen3 weights.
    ``weak_weights_full_clearance`` isolates the normalized half-sine shortfall
    while retaining the weak R01/R02 terrain weights. ``weak_full_action_rate``
    retains the weak clearance and all weak weights except the full action-rate
    penalty, isolating that single smoothness weight from R02B.
    ``weak_full_action_phase`` additionally restores only the full phase-joint
    reference weight, isolating that phase weight from R05.
    ``weak_full_action_phase_gait`` then restores only the full foot-gait weight,
    isolating that gait-contact weight from R06 while keeping weak air time.
    target is the effective delayed joint target. Real and imagined rollouts both
    use the nominal actuator model for the same recovery-only per-joint power
    violation; current DR keeps those actuator parameters fixed and replay stores
    no full per-world actuator tuple. Each motor has its own rated-power soft cap.
    """
    _, R1, v1, w1, q1, qd1 = S1
    rec = recovering.astype(jnp.float32)
    alive = 1.0 - rec
    local = mv3(tr3(R1), v1)
    body_w = mv3(tr3(R1), w1)
    lin_err = jnp.sum(jnp.square(local[:, :2] - cmd[:, :2]), -1) + 2.0 * jnp.square(local[:, 2])
    lin = jnp.exp(-lin_err / TRACK_LIN_STD**2)
    ang_err = jnp.square(body_w[:, 2] - cmd[:, 2]) + .05 * jnp.sum(jnp.square(body_w[:, :2]), -1)
    ang = jnp.exp(-ang_err / TRACK_ANG_STD**2)
    low = 1 - jnp.clip(kin.base_h / RISE_HEIGHT, 0.0, 1.0)
    tilt = jnp.clip(1 - R1[:, 2, 2], 0.0, 1.0)
    acc = (qd1 - S0[5]) / DT
    lim = jnp.sum(jnp.clip(q_soft[..., 0] - q1, 0.0, None) + jnp.clip(q1 - q_soft[..., 1], 0.0, None), -1)
    active = (jnp.linalg.norm(cmd[:, :2], axis=-1) + jnp.abs(cmd[:, 2]) > .1).astype(jnp.float32)
    currently_up = alive * is_up(kin.base_h, R1).astype(jnp.float32)
    moving_up = active * currently_up
    if phase is None:
        phase = jnp.zeros((q1.shape[0], 2), jnp.float32)
    phase = jnp.asarray(phase, jnp.float32)
    swing = (phase >= GAIT_STANCE).astype(jnp.float32) * moving_up[:, None]
    stance = (phase < GAIT_STANCE).astype(jnp.float32) * moving_up[:, None]
    expected_contact = stance > 0
    hard_contact = contact >= .5
    gait = jnp.mean((expected_contact == hard_contact).astype(jnp.float32), -1) * moving_up
    swing_progress = jnp.clip((phase - GAIT_STANCE) / (1.0 - GAIT_STANCE), 0.0, 1.0)
    h_des = jnp.min(kin.foot_h, axis=-1, keepdims=True) + FOOT_CLEARANCE * jnp.sin(jnp.pi * swing_progress)
    flat_clearance = jnp.sum(jnp.square((kin.foot_h - h_des) / FOOT_CLEARANCE) * swing, -1)
    swing_target = jnp.asarray(clearance_target, jnp.float32)
    if swing_target.ndim == kin.foot_h.ndim - 1:
        swing_target = swing_target[..., None]
    # R01/R02 weak profile: cd846cb's one-sided, velocity-weighted shortfall.
    weak_rough_clearance = (jnp.sum(jnp.clip(swing_target - kin.foot_h, min=0)
                                    * jnp.linalg.norm(kin.foot_v[..., :2], axis=-1), -1) * moving_up)
    # 12450 full profile: obstacle-aware half-sine timing and normalized error.
    # Only clearance below the target is penalized; excess clearance remains free.
    base_target = jnp.maximum(swing_target, FOOT_CLEARANCE)
    rough_des = jnp.min(kin.foot_h, axis=-1, keepdims=True) + base_target * jnp.sin(jnp.pi * swing_progress)
    full_rough_clearance = jnp.sum(jnp.square(jnp.clip((rough_des - kin.foot_h) / base_target, min=0.0)) * swing, -1)
    if not terrain_adaptive:
        clearance = flat_clearance
    elif terrain_rewards in ("weak", "weak_full_action_rate", "weak_full_action_phase", "weak_full_action_phase_gait"):
        clearance = weak_rough_clearance
    elif terrain_rewards in ("full", "weak_weights_full_clearance"):
        clearance = full_rough_clearance
    else:
        raise ValueError(f"unknown terrain reward profile: {terrain_rewards}")
    slip = jnp.sum(jnp.sum(jnp.square(kin.foot_v[..., :2]), -1) * (contact > .5), -1) * moving_up
    if footstep is None:
        first_contact = jnp.zeros_like(contact)
        current_air = jnp.zeros_like(contact)
        current_contact = jnp.zeros_like(contact)
    else:
        stepped, first_contact, _ = footstep_step(footstep, kin.foot_h, contact)
        current_air, current_contact = stepped.air, stepped.contact_time
    in_contact = current_contact > 0.0
    single_stance = jnp.mean(in_contact.astype(jnp.float32), axis=-1) == .5
    in_mode_time = jnp.where(in_contact, current_contact, current_air)
    mode_time = jnp.min(jnp.where(single_stance[:, None], in_mode_time, 0.0), axis=-1)
    air_time = jnp.clip(FOOT_AIR_TARGET - jnp.abs(mode_time - FOOT_AIR_TARGET), min=0.0) * active * alive
    force = jnp.zeros_like(contact) if foot_force is None else foot_force
    soft_landing = jnp.sum(first_contact * force, -1) * active * alive
    ids = jnp.asarray(PHASE_JOINT_IDS)
    foot_ids = jnp.asarray([0, 0, 0, 1, 1, 1], jnp.int32)
    swing_amp = jnp.sin(jnp.pi * swing_progress) * (phase >= GAIT_STANCE)
    reference = jnp.asarray(POSTURE_Q, jnp.float32)[ids] + jnp.asarray(PHASE_JOINT_OFFSET, jnp.float32)[ids] * swing_amp[:, foot_ids]
    joint_sq = jnp.square((q1[:, ids] - reference) / jnp.asarray(PHASE_JOINT_STD))
    # The source evaluates all six joints in every moving step (stance reference
    # is the v5 posture), then averages rather than summing only the swing leg.
    phase_reference = jnp.mean(joint_sq, -1) * active * alive
    total_speed = jnp.linalg.norm(cmd[:, :2], axis=-1) + jnp.abs(cmd[:, 2])
    std = jnp.where((total_speed < .1)[:, None], POSTURE_STAND_STD,
                    jnp.where((total_speed < 1.5)[:, None], POSTURE_STD, POSTURE_RUN_STD))
    posture = jnp.exp(-jnp.mean(jnp.square((q1 - POSTURE_Q) / std), -1)) * alive
    stand_still = jnp.sum(jnp.square(q1 - POSTURE_Q), -1) * (1 - active) * alive
    # Both source body-rate terms use the world-frame x/y angular velocity.
    body_rate = jnp.sum(jnp.square(w1[:, :2]), -1) * currently_up
    if kin.foot_up is None:
        foot_orientation = jnp.zeros_like(moving_up)
    else:
        foot_orientation = jnp.sum((1.0 - kin.foot_up[..., 2]) * swing, -1)
    if kin.foot_p is None:
        lateral_limit = jnp.zeros_like(moving_up)
        lateral_path = jnp.zeros_like(moving_up)
        feet_adduction = jnp.zeros_like(moving_up)
    else:
        delta_y = kin.foot_p[:, 0, 1] - kin.foot_p[:, 1, 1]
        excess = jnp.clip(jnp.abs(delta_y) - FOOT_LATERAL_MAX, 0.0, None)
        lateral_limit = jnp.square(excess / .05) * currently_up
        lateral_error = jnp.abs(kin.foot_p[..., 1] - FOOT_LATERAL_TARGET)
        lateral_excess = jnp.clip(lateral_error - FOOT_LATERAL_TOL, 0.0, None)
        lateral_path = jnp.sum(jnp.square(lateral_excess / FOOT_LATERAL_TOL) * swing, -1)
        foot_y = kin.foot_p[..., 1]
        inward = (jnp.clip(FOOT_INNER_MIN - foot_y[:, 0], 0.0, None)
                  + jnp.clip(foot_y[:, 1] + FOOT_INNER_MIN, 0.0, None))
        feet_adduction = inward * currently_up / .05
    # Positive left roll and negative right roll abduct the legs.  Penalize
    # only the opposite, inward directions beyond the small nominal-pose band;
    # outward abduction remains governed by the existing foot-distance limit.
    thigh_inward = (jnp.clip(-THIGH_ADDUCT_LIMIT - q1[:, 1], 0.0, None)
                    + jnp.clip(q1[:, 7] - THIGH_ADDUCT_LIMIT, 0.0, None))
    thigh_adduction = jnp.square(thigh_inward / .08) * currently_up
    if target is None:
        getup_energy = jnp.zeros_like(rec)
    else:
        # Penalize each motor's excursion above its own continuous mechanical
        # power rating. Summing dimensionless violations does not dilute a single
        # joint's peak with the other joints' power, unlike a total-power penalty.
        tau = actuator_torque(S0[4], S0[5], jnp.asarray(target, jnp.float32))
        power_ratio = jnp.abs(tau * S0[5]) / jnp.asarray(RATED_POWER, jnp.float32)
        getup_energy = rec * jnp.sum(jax.nn.relu(power_ratio - 1.0), axis=-1)
    # Student v5 arm reference: speed-dependent cosine target in joint space.
    # It is disabled in stage 1 because v5 resumed from a stable walker whereas
    # this run starts from scratch; the formula is retained for stage 2.
    vx = cmd[:, 0]
    arm_moving = jnp.abs(vx) >= .05
    arm_amp = jnp.sign(vx) * jnp.clip(ARM_AMP_BASE + ARM_AMP_GAIN * jnp.abs(vx), max=ARM_AMP_MAX) * arm_moving
    arm_ref = jnp.asarray(POSTURE_Q, jnp.float32)[jnp.asarray([13, 17])] + (arm_amp * jnp.cos(2 * jnp.pi * phase[:, 0]))[:, None]
    arm_err = q1[:, jnp.asarray([13, 17])] - arm_ref
    arm_swing = jnp.exp(-jnp.mean(jnp.square(arm_err), -1) / ARM_SIGMA**2) * arm_moving * currently_up
    return {
        "track_lin": alive * lin, "track_ang": alive * ang,
        "body_orientation": alive * jnp.sum(jnp.square(R1[:, :2, 2]), -1),
        "posture": posture, "action_rate": jnp.sum(jnp.square(a - a_prev), -1),
        "joint_acc": jnp.sum(jnp.square(acc), -1), "joint_limits": lim,
        "foot_gait": gait, "foot_clearance": clearance, "foot_slip": slip,
        "soft_landing": soft_landing, "stand_still": stand_still,
        "body_ang_vel": body_rate, "body_pitch_roll_ang_vel": body_rate,
        "phase_joint_reference": phase_reference, "feet_air_time": air_time,
        "swing_foot_orientation": foot_orientation, "feet_lateral_distance": lateral_limit,
        "swing_lateral_path": lateral_path, "arm_swing": arm_swing,
        "rise": rec * (2.0 * low + 2.0 * tilt),
        "self_collision": collisions, "termination": terminated,
        "feet_adduction": feet_adduction, "thigh_adduction": thigh_adduction,
        "getup_energy": getup_energy,
    }


def weighted(terms, terrain_adaptive=False, terrain_rewards="weak"):
    """Apply one fixed reward-weight set per rollout; recovery gating is in `terms`."""
    if terrain_rewards not in ("weak", "full", "weak_weights_full_clearance", "weak_full_action_rate", "weak_full_action_phase", "weak_full_action_phase_gait"):
        raise ValueError(f"unknown terrain reward profile: {terrain_rewards}")
    weak_weights = terrain_rewards in ("weak", "weak_weights_full_clearance", "weak_full_action_rate", "weak_full_action_phase", "weak_full_action_phase_gait")
    weights = {**WEIGHTS, **ROUGH_WEIGHTS} if terrain_adaptive and weak_weights else WEIGHTS
    if terrain_adaptive and terrain_rewards in ("weak_full_action_rate", "weak_full_action_phase", "weak_full_action_phase_gait"):
        weights = {**weights, "action_rate": WEIGHTS["action_rate"]}
    if terrain_adaptive and terrain_rewards in ("weak_full_action_phase", "weak_full_action_phase_gait"):
        weights = {**weights, "phase_joint_reference": WEIGHTS["phase_joint_reference"]}
    if terrain_adaptive and terrain_rewards == "weak_full_action_phase_gait":
        weights = {**weights, "foot_gait": WEIGHTS["foot_gait"]}
    return {k: DT * weights[k] * terms[k] for k in TERMS}


# ------------------------------------------------------------------ domain randomization (at start-up, once per env)
FOOT_FRICTION = (0.3, 1.6)  # v5arm startup range, one value shared by the foot geoms of an env
FOOT_SOLREF_T = (0.02, 0.05)  # foot contact time constant, sampled once per environment
N_FOOT_GEOMS = 2  # one native ankle-roll collision mesh per foot
ENCODER_BIAS = 0.015  # +- rad per joint
ANKLE_SAG_DEG = (-10.0, 2.0)  # mirrored left +s / right -s, resampled on episode reset
TORSO_COM_X = (-0.025, 0.02)  # v5arm torso fore/aft offset; no torso Y/Z randomization
BASE_COM = 0.01  # +- m independently on base_link X/Y/Z
FOOT_CONTACT_H, FOOT_CONTACT_SOFT = 0.001, 0.001  # imagination: a foot whose lowest sole point is within 1 mm of the floor touches it
SELF_FORCE = 10.0  # N: a self-contact above this counts
