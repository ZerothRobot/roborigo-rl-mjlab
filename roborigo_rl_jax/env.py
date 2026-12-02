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
NO_LOAD_SPEED = np.array([(170.0 if _group(n) == "leg" else 210.0) * RPM for n in DOF], np.float32)
VELOCITY_LIMIT = np.array([min(12.0 if "ankle" in n else float("inf"), float(RATED_SPEED[i])) for i, n in enumerate(DOF)], np.float32)
X1, X2 = PEAK_SPEED, NO_LOAD_SPEED
Y1, Y2 = EFFORT.copy(), EFFORT.copy()
VA = 0.01  # rad/s at which the static friction is fully active

# Nominal-model randomization, sampled once per environment. These extend AMP_mjlab's friction/CoM/encoder/push terms.
MASS_SCALE = (0.90, 1.10)
INERTIA_SCALE = (0.90, 1.10)
ARMATURE_SCALE = (0.95, 1.05)  # common robot-wide calibration error
MOTOR_SCALE = (0.95, 1.05)
STATIC_FRICTION_SCALE = (0.90, 1.10)
DYNAMIC_FRICTION_SCALE = (0.90, 1.10)
KP_SCALE = (0.95, 1.05)
KD_SCALE = (0.95, 1.05)
DYNAMICS_CONTEXT_DIM = 14  # foot mu, torso CoM xyz, eight scales, and two normalized delay-step values

_DEFAULT = {"left_thigh_pitch": -0.10, "left_thigh_roll": -0.02, "left_knee": 0.30, "left_ankle_pitch": -0.20,
            "left_ankle_roll": 0.025, "right_thigh_pitch": 0.10, "right_thigh_roll": 0.02, "right_knee": -0.30,
            "right_ankle_pitch": 0.20, "right_ankle_roll": -0.025, "left_arm_pitch": -0.15, "left_arm_roll": 0.05,
            "left_elbow_pitch": -0.60, "right_arm_pitch": 0.15, "right_arm_roll": -0.05,
            "right_elbow_pitch": 0.60}
DEFAULT_Q = np.asarray([_DEFAULT.get(n, 0.0) for n in DOF], np.float32)
DEFAULT_HEIGHT = 0.38018480287871786  # sole-aligned base height of the new URDF at DEFAULT_Q
SOFT_LIMIT = 0.9  # soft joint limits: this share of each joint's range, around its middle
# Standing uses the measured keyframe tolerance; locomotion uses a looser mjlab-style variable-posture tolerance.
POSTURE_STD = np.asarray([0.25 if _group(n) == "leg" else 0.45 for n in DOF], np.float32)
POSTURE_WALK_STD = 1.5 * POSTURE_STD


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
FRAME_DIM = 3 + 3 + 3 + 3 * J  # base angular velocity, projected gravity, command, q - q0, qd, last action
OBS_DIM = HIST * FRAME_DIM  # 288 for RoboRigo
_NOISE = np.concatenate([np.full(3, 0.2), np.full(3, 0.05), np.zeros(3), np.full(J, 0.01), np.full(J, 0.5), np.zeros(J)]).astype(np.float32)


def obs_frame(S, a_last, cmd, key=None):
    """One frame of the actor observation, unscaled: base_link angular velocity (base frame), gravity in the base frame, the command,
    q - q0, qd and the last raw action. key: add uniform noise (+-0.2, +-0.05, 0, +-0.01, +-0.5, 0)."""
    _, R, _, w, q, qd = S
    x = jnp.concatenate((mv3(tr3(R), w), -R[..., 2, :], cmd, q - DEFAULT_Q, qd, a_last), -1)
    if key is not None:
        x = x + _NOISE * jax.random.uniform(key, x.shape, minval=-1.0, maxval=1.0)
    return x


def push_frame(hist, frame, fresh=None):
    """The history (N, HIST * FRAME_DIM) with `frame` appended; where `fresh`, every slot is the frame (backfilled after a reset)."""
    rolled = jnp.concatenate((hist[:, FRAME_DIM:], frame), -1)
    if fresh is None:
        return rolled
    return jnp.where(fresh[:, None], jnp.tile(frame, (1, HIST)), rolled)


def action_with_delay(action, previous, delay, previous2=None):
    """Select the current, one-step-old or two-step-old request independently in each environment."""
    older = previous if previous2 is None else previous2
    d = jnp.asarray(delay)[:, None]
    return jnp.where(d == 0, action, jnp.where(d == 1, previous, older))


def observation_with_delay(previous_frame, frame, delay, reset=None, previous2=None):
    """Select a current, 20 ms or 40 ms packet; resets always backfill from the new episode's current frame."""
    older = previous_frame if previous2 is None else previous2
    d = jnp.asarray(delay)[:, None]
    packet = jnp.where(d == 0, frame, jnp.where(d == 1, previous_frame, older))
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
PUSH_INTERVAL = (1.0, 3.0)  # AMP_mjlab: seconds between pushes, independently per environment
PUSH_ROOT = (1.0, 0.5, 0.4, 0.52, 0.52, 0.78)  # overwrite free-joint vx/vy/vz and wx/wy/wz with U[-limit, limit]
SHOVE_ROOT = (1.0, 1.0, 0.0, 1.0, 1.0, 1.5)  # a shove adds U[-1, 1] times these to the root velocity
SHOVE_JOINT = 1.0  # ... and U[-1, 1] rad/s to every joint velocity


# ------------------------------------------------------------------ rewards (every weight times dt)
WEIGHTS = {
    "track_lin": 1.5,  # narrow velocity kernel; locomotion only
    "track_ang": 1.0,  # narrow yaw-rate kernel plus body roll/pitch-rate rejection
    "posture": 1.0,  # upright standing and moving; walking uses looser per-joint tolerances
    "rise": -1.0,  # 2 (1 - clip(z / RISE_HEIGHT)) + 2 clip(1 - R_zz), only while down
    "body_ang_vel_xy": 0.5,  # exp(-|w_base,body xy|^2 / 3.14^2), off while down
    "termination": -200.0,
    "joint_acc": -2.5e-7,
    "joint_speed": -0.05,  # squared excess beyond rated output speed (12 rad/s for ankles)
    "joint_limits": -10.0,
    "action_rate": -0.01,
    "foot_clearance": -0.25,  # velocity-weighted shortfall below the per-foot terrain-aware swing target
    "foot_flight": -0.10,  # both feet airborne during commanded locomotion, only while up
    "foot_slip": -1.0,
    "self_collision": -0.1,
}
WRIST_IDX = tuple(i for i, n in enumerate(DOF) if "wrist" in n)  # empty: RoboRigo has no wrist joints
TERMS = tuple(WEIGHTS)
TRACK_LIN_STD = 0.25  # std (m/s) of the linear tracking kernel
TRACK_ANG_STD = 0.5  # std (rad/s) of the yaw-rate part of the angular tracking kernel
FOOT_CLEARANCE = 0.04  # m, original base swing target; the course adds its difficulty-scaled obstacle height
RISE_HEIGHT = 0.75 * DEFAULT_HEIGHT / 0.78  # the same standing-height fraction as RoboRigo RL JAX, about 0.366 m


class Kin(NamedTuple):
    """The frames the rewards read (the simulator and imagination fill it from forward kinematics)."""

    torso_R: jax.Array  # (N, 3, 3)
    torso_v: jax.Array  # (N, 3) world linear velocity of the torso_link origin
    torso_w: jax.Array  # (N, 3) world angular velocity
    foot_v: jax.Array  # (N, 2, 3) world velocities of the left_foot / right_foot sites
    foot_h: jax.Array  # (N, 2) lowest sole point above the support-foot reference surface
    base_h: jax.Array  # (N,) pelvis height above the local support surface


def reward_terms(S0, S1, kin: Kin, a, a_prev, cmd, recovering, terminated, contact, collisions, q_soft,
                 clearance_target=FOOT_CLEARANCE):
    """Unweighted terms of one step, read on the state S1 after it. cmd: the command the policy saw; recovering (N,): the robot has not
    been up in this episode; terminated (N,) in [0, 1]; contact (N, 2) foot-ground contact in [0, 1]; collisions (N,) the number of
    substeps with a self-collision above 10 N; q_soft (J, 2) the soft joint limits."""
    _, R1, v1, w1, q1, qd1 = S1
    rec = recovering.astype(jnp.float32)
    # tracking on the pelvis: read on the torso, a policy turned its waist by ~1 rad and walked sideways with the torso facing the command
    yaw_c, yaw_s = jnp.cos(heading(R1)), jnp.sin(heading(R1))
    local = jnp.stack((yaw_c * v1[:, 0] + yaw_s * v1[:, 1], -yaw_s * v1[:, 0] + yaw_c * v1[:, 1], v1[:, 2]), -1)  # in its yaw frame
    target = jnp.concatenate((cmd[:, :2], jnp.zeros_like(cmd[:, :1])), -1)
    lin = jnp.exp(-jnp.sum(jnp.square(local - target), -1) / TRACK_LIN_STD**2)
    body_w = mv3(tr3(R1), w1)
    ang = jnp.exp(-(jnp.square(w1[:, 2] - cmd[:, 2]) * (3.14**2 / TRACK_ANG_STD**2) + jnp.sum(jnp.square(body_w[:, :2]), -1)) / 3.14**2)
    root_rot = jnp.exp(-jnp.sum(jnp.square(body_w[:, :2]), -1) / 3.14**2)
    low = 1 - jnp.clip(kin.base_h / RISE_HEIGHT, 0.0, 1.0)
    tilt = jnp.clip(1 - R1[:, 2, 2], 0.0, 1.0)
    acc = (qd1 - S0[5]) / DT
    lim = jnp.sum(jnp.clip(q_soft[:, 0] - q1, 0.0, None) + jnp.clip(q1 - q_soft[:, 1], 0.0, None), -1)
    active = (jnp.linalg.norm(cmd[:, :2], axis=-1) + jnp.abs(cmd[:, 2]) > 0.1).astype(jnp.float32)
    up = is_up(kin.base_h, R1).astype(jnp.float32) * (1 - rec)
    moving_up = active * up
    slip = jnp.sum(jnp.sum(jnp.square(kin.foot_v[..., :2]), -1) * contact, -1) * moving_up
    swing_target = jnp.asarray(clearance_target, jnp.float32)
    if swing_target.ndim == kin.foot_h.ndim - 1:
        swing_target = swing_target[..., None]
    clearance = jnp.sum(jnp.clip(swing_target - kin.foot_h, min=0)
                        * jnp.linalg.norm(kin.foot_v[..., :2], axis=-1), -1) * moving_up
    flight = jnp.prod(1 - contact, axis=-1) * moving_up
    over_speed = jnp.clip((jnp.abs(qd1) - VELOCITY_LIMIT) / VELOCITY_LIMIT, 0.0, 4.0)
    std = jnp.where(active[:, None] > 0, POSTURE_WALK_STD, POSTURE_STD)
    posture = jnp.exp(-jnp.mean(jnp.square((q1 - DEFAULT_Q) / std), -1))
    return {"posture": up * posture, "track_lin": (1 - rec) * lin, "track_ang": (1 - rec) * ang, "rise": rec * (2.0 * low + 2.0 * tilt), "body_ang_vel_xy": (1 - rec) * root_rot,
            "termination": terminated, "joint_acc": jnp.sum(jnp.square(acc), -1), "joint_speed": (1 - rec) * jnp.sum(jnp.square(over_speed), -1),
            "joint_limits": lim, "action_rate": jnp.sum(jnp.square(a - a_prev), -1), "foot_clearance": clearance, "foot_flight": flight,
            "foot_slip": slip, "self_collision": collisions}  # fmt: skip


def weighted(terms):
    return {k: DT * WEIGHTS[k] * terms[k] for k in TERMS}


# ------------------------------------------------------------------ domain randomization (at start-up, once per env)
FOOT_FRICTION = (0.3, 1.2)  # one value shared by the foot geoms of an env
N_FOOT_GEOMS = 2  # one native ankle-roll collision mesh per foot
ENCODER_BIAS = 0.015  # +- rad per joint
OBS_DELAY_STEPS = (0, 2)  # fixed per environment: 0, 20 or 40 ms at the 50 Hz control rate
ACT_DELAY_STEPS = (0, 2)  # independent per-environment execution delay over the same three steps
TORSO_COM = (0.025, 0.025, 0.03)  # +- m added to torso_link's CoM
FOOT_CONTACT_H, FOOT_CONTACT_SOFT = 0.001, 0.001  # imagination: a foot whose lowest sole point is within 1 mm of the floor touches it
SELF_FORCE = 10.0  # N: a self-contact above this counts
