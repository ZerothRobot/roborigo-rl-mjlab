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


# Authoritative RoboRigo actuator snapshot: armature, peak effort, PD gains, raw-action scale, Coulomb and viscous friction.
# No measured torque-speed curve exists in that snapshot. The Unitree curve is therefore disabled over the physical velocity range
# (X1 is far above any finite joint velocity); effort clipping and measured friction remain active in RoboRigo RL JAX's actuator equation.
_M = {
    "leg": (0.02649, 25.0, 100.0, 3.0, 0.125, 0.51, 0.0432),
    "lateral": (0.0067367, 10.0, 80.0, 2.5, 0.0625, 0.146, 0.0306),
    "ankle": (0.0067367, 10.0, 40.0, 1.5, 0.25, 0.146, 0.0306),
    "arm": (0.0067367, 10.0, 30.0, 1.2, 0.0833333, 0.146, 0.0306),
}
_P = np.asarray([_M[_group(n)] for n in DOF], np.float64)
ARMATURE, EFFORT, KP, KD, ACTION_SCALE, FS, FD = (_P[:, i].astype(np.float32) for i in range(7))
X1 = np.full(J, 1e6, np.float32)
X2 = np.full(J, 2e6, np.float32)
Y1 = EFFORT.copy()
Y2 = EFFORT.copy()
VA = 0.01  # rad/s at which the static friction is fully active

_DEFAULT = {"left_thigh_pitch": -0.10, "left_thigh_roll": -0.02, "left_knee": 0.30, "left_ankle_pitch": -0.20,
            "left_ankle_roll": 0.025, "right_thigh_pitch": 0.10, "right_thigh_roll": 0.02, "right_knee": -0.30,
            "right_ankle_pitch": 0.20, "right_ankle_roll": -0.025, "left_arm_pitch": -0.15, "left_arm_roll": 0.05,
            "left_elbow_pitch": 0.60, "right_arm_pitch": 0.15, "right_arm_roll": -0.05,
            "right_elbow_pitch": -0.60}
DEFAULT_Q = np.asarray([_DEFAULT.get(n, 0.0) for n in DOF], np.float32)
DEFAULT_HEIGHT = 0.3617  # base_link height of the authoritative standing keyframe
SOFT_LIMIT = 0.9  # soft joint limits: this share of each joint's range, around its middle


def joint_target(a, bias):
    """The PD law's joint target of raw actions a: q0 + scale a, minus the encoder bias (the joint settles off the commanded target by
    the bias)."""
    return DEFAULT_Q + ACTION_SCALE * a - bias


def actuator_torque(q, qd, target):
    """RoboRigo PD torque with the reference effort/friction equation. Y1/Y2 equal the measured effort and X1/X2 disable the unavailable
    Unitree torque-speed curve over the physical velocity range; friction is Fs tanh(qd / Va) + Fd qd."""
    tau = KP * (target - q) - KD * qd
    lim = jnp.minimum(jnp.where(qd * tau > 0, Y1, Y2), EFFORT)
    slope = jnp.clip(-lim / jnp.maximum(X2 - X1, 1e-6) * (jnp.abs(qd) - X1) + lim, 0.0, None)
    lim = jnp.where(jnp.abs(qd) < X1, lim, slope)
    tau = jnp.clip(tau, -lim, lim)
    return tau - (FS * jnp.tanh(qd / VA) + FD * qd)


def actuator_ctrl(q, qd, target):
    """The control of MuJoCo's position actuator (gain kp, bias -kp q - kd qd) that yields `actuator_torque`: q + (tau + kd qd) / kp.
    The actuator's force range (+- effort) clamps the result, and the implicitfast integrator treats its -kd qd term implicitly."""
    return q + (actuator_torque(q, qd, target) + KD * qd) / KP


# ------------------------------------------------------------------ commands (RoboRigo RL JAX's UniformVelocityCommand state machine)
# RoboRigo's AMP clips contain walking at about 0.38 m/s (95th percentile), running at about 0.72 m/s and lateral motion at about
# 0.27 m/s. Keep the reference sampler but replace G1's range with the requested conservative RoboRigo baseline envelope.
CMD_RANGE = np.asarray([[-0.5, 0.8], [-0.3, 0.3], [-0.5, 0.5]], np.float32)  # vx, vy, wz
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


def sample_cmd(key, n) -> Cmd:
    k = jax.random.split(key, 5)
    vel = jax.random.uniform(k[0], (n, 3), minval=CMD_RANGE[:, 0], maxval=CMD_RANGE[:, 1])
    heading = jax.random.uniform(k[1], (n,), minval=HEADING_RANGE[0], maxval=HEADING_RANGE[1])
    return Cmd(vel, heading, jax.random.uniform(k[2], (n,)) <= REL_HEADING, jax.random.uniform(k[3], (n,)) <= REL_STANDING,
               jax.random.uniform(k[4], (n,), minval=RESAMPLE_S[0], maxval=RESAMPLE_S[1]))  # fmt: skip


def where_cmd(mask, a: Cmd, b: Cmd) -> Cmd:
    return Cmd(*(jnp.where(mask[:, None] if x.ndim == 2 else mask, x, y) for x, y in zip(a, b)))


def heading(R):
    """The world heading of a body of rotation R (the yaw of its x axis)."""
    return jnp.arctan2(R[..., 1, 0], R[..., 0, 0])


def command(c: Cmd, R):
    """The command the policy observes (N, 3): the drawn one, with wz = clip(0.5 wrap(heading target - heading)) in heading envs, and zero
    in standing envs."""
    err = c.heading - heading(R)
    err = jnp.arctan2(jnp.sin(err), jnp.cos(err))
    wz_hd = jnp.clip(HEADING_K * err, CMD_RANGE[2, 0], CMD_RANGE[2, 1])
    wz = jnp.where(c.is_heading, wz_hd, c.vel[:, 2])
    out = jnp.concatenate((c.vel[:, :2], wz[:, None]), -1)
    return jnp.where(c.is_standing[:, None], 0.0, out)


def tick(c: Cmd, key) -> Cmd:
    """One policy step of the command term: time_left -= dt, then a fresh draw where it ran out."""
    c = c._replace(time_left=c.time_left - DT)
    return where_cmd(c.time_left <= 0.0, sample_cmd(key, c.vel.shape[0]), c)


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


# ------------------------------------------------------------------ terminations and get-up recovery
# A robot that is up (or has been up in this episode) is ended by a net contact force above 1 N on a termination body. A robot that
# starts down (a get-up reset) is not ended by contact, is given GETUP_S to rise, and is penalized for being low and tilted until it has
# been up.
# Preserve upstream InstantAMP's height thresholds relative to each robot's standing base height: RoboRigo is 0.3617 m versus G1's 0.78 m.
UP_HEIGHT, UP_TILT = 0.6 * DEFAULT_HEIGHT / 0.78, 0.3  # "up": base height and tilt; about 0.278 m and 45 degrees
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
PUSH_INTERVAL = (5.0, 10.0)  # s between pushes, per env; a push overwrites the root's world (vx, vy) with U[-1, 1] each
PUSH_VEL = 1.0
SHOVE_ROOT = (1.0, 1.0, 0.0, 1.0, 1.0, 1.5)  # a shove adds U[-1, 1] times these to the root's (vx, vy, vz, wx, wy, wz) ...
SHOVE_JOINT = 1.0  # ... and U[-1, 1] rad/s to every joint velocity


# ------------------------------------------------------------------ rewards (every weight times dt)
WEIGHTS = {
    "track_lin": 1.0,  # exp(-|v_base (yaw frame) - (cmd_xy, 0)|^2 / 1^2), off while down
    "track_ang": 1.0,  # exp(-((w_base,z - cmd_wz)^2 + |w_base,body xy|^2) / 3.14^2), off while down
    "rise": -1.0,  # 2 (1 - clip(z / RISE_HEIGHT)) + 2 clip(1 - R_zz), only while down
    "body_ang_vel_xy": 0.5,  # exp(-|w_base,body xy|^2 / 3.14^2), off while down
    "termination": -200.0,
    "joint_acc": -2.5e-7,
    "joint_limits": -10.0,
    "action_rate": -0.01,
    "foot_slip": -0.25,
    "self_collision": -0.1,
}
WRIST_IDX = tuple(i for i, n in enumerate(DOF) if "wrist" in n)  # empty: RoboRigo has no wrist joints
TERMS = tuple(WEIGHTS)
TRACK_LIN_STD = 1.0  # std (m/s) of the linear tracking kernel
TRACK_ANG_STD = 3.14  # std (rad/s) of the yaw-rate part of the angular tracking kernel
RISE_HEIGHT = 0.75 * DEFAULT_HEIGHT / 0.78  # the same standing-height fraction as RoboRigo RL JAX, about 0.347 m


class Kin(NamedTuple):
    """The frames the rewards read (the simulator and imagination fill it from forward kinematics)."""

    torso_R: jax.Array  # (N, 3, 3)
    torso_v: jax.Array  # (N, 3) world linear velocity of the torso_link origin
    torso_w: jax.Array  # (N, 3) world angular velocity
    foot_v: jax.Array  # (N, 2, 3) world velocities of the left_foot / right_foot sites


def reward_terms(S0, S1, kin: Kin, a, a_prev, cmd, recovering, terminated, contact, collisions, q_soft):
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
    low = 1 - jnp.clip(S1[0][:, 2] / RISE_HEIGHT, 0.0, 1.0)
    tilt = jnp.clip(1 - R1[:, 2, 2], 0.0, 1.0)
    acc = (qd1 - S0[5]) / DT
    lim = jnp.sum(jnp.clip(q_soft[:, 0] - q1, 0.0, None) + jnp.clip(q1 - q_soft[:, 1], 0.0, None), -1)
    active = (jnp.linalg.norm(cmd[:, :2], axis=-1) + jnp.abs(cmd[:, 2]) > 0.1).astype(jnp.float32)
    slip = jnp.sum(jnp.sum(jnp.square(kin.foot_v[..., :2]), -1) * contact, -1) * active
    return {"track_lin": (1 - rec) * lin, "track_ang": (1 - rec) * ang, "rise": rec * (2.0 * low + 2.0 * tilt), "body_ang_vel_xy": (1 - rec) * root_rot,
            "termination": terminated, "joint_acc": jnp.sum(jnp.square(acc), -1), "joint_limits": lim,
            "action_rate": jnp.sum(jnp.square(a - a_prev), -1), "foot_slip": slip, "self_collision": collisions}  # fmt: skip


def weighted(terms):
    return {k: DT * WEIGHTS[k] * terms[k] for k in TERMS}


# ------------------------------------------------------------------ domain randomization (at start-up, once per env)
FOOT_FRICTION = (0.3, 1.2)  # one value shared by the foot geoms of an env
N_FOOT_GEOMS = 2  # one native ankle-roll collision mesh per foot
ENCODER_BIAS = 0.015  # +- rad per joint
TORSO_COM = (0.025, 0.025, 0.03)  # +- m added to torso_link's CoM
FOOT_CONTACT_H, FOOT_CONTACT_SOFT = 0.001, 0.001  # imagination: a foot whose lowest sole point is within 1 mm of the floor touches it
SELF_FORCE = 10.0  # N: a self-contact above this counts
