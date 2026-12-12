"""Adversarial motion prior (AMP, Peng et al. 2021) for RoboRigo, in JAX and on the world model's imagination.

RoboRigo RL JAX's discriminator, WGAN-GP loss, normalization and differentiable style reward are unchanged. A frame contains the 21 joint
positions and velocities, base angular velocity and gravity in the base frame, and feet/arm-end positions relative to the base in its
heading frame: 21 + 21 + 3 + 3 + 12 = 60 values. RoboRigo has no wrist joints; its elbow-pitch links are the arm-end key bodies.
"""

from __future__ import annotations

import glob
import os

import jax
import jax.numpy as jnp
import numpy as np

from . import env, nets, optim
from .rot import mv3, quat_to_mat, tr3, yaw_mat
from .resets import _centered_mean, _heading_velocity

WRIST = tuple(env.WRIST_IDX)  # empty on RoboRigo; retained only for RoboRigo RL JAX's feature-switch interface
KEPT = np.arange(env.J)
KEY_BODIES = ("left_ankle_roll_link", "right_ankle_roll_link", "left_elbow_pitch_link", "right_elbow_pitch_link")
FRAME_DIM = 2 * len(KEPT) + 3 + 3 + 3 * len(KEY_BODIES)


def use_wrists(on: bool):
    """Reference-compatible feature switch. With no wrist joints, both settings retain all 21 RoboRigo joints."""
    global KEPT, FRAME_DIM
    KEPT = np.arange(env.J) if on else np.asarray([j for j in range(env.J) if j not in WRIST])
    FRAME_DIM = 2 * len(KEPT) + 3 + 3 + 3 * len(KEY_BODIES)


EMA = 0.99  # running mean scores of the critic
GP_WEIGHT = 10.0
DRIFT = 1e-3
SCORE_FLOOR = 0.5  # smallest half-gap in the style reward


def frame(S, key_pos):
    """Frame features (.., FRAME_DIM) of states S = (p, R, v, w, q, qd) (world-frame w) and the key bodies' world positions (.., 4, 3)."""
    p, R, _, w, q, qd = S
    return jnp.concatenate((q[..., KEPT], qd[..., KEPT], mv3(tr3(R), w), -R[..., 2, :], mv3(tr3(yaw_mat(R))[..., None, :, :], key_pos - p[..., None, :]).reshape(*p.shape[:-1], -1)), -1)


CMD_BIN_EDGES = np.asarray([-0.5, -0.1, 0.1, 0.5], np.float32)  # negative/high, negative/low, idle, positive/low, positive/high
CMD_BINS = 5**3


def command_bins(cmd):
    """Occupancy bins (...,) for (vx, vy, yaw); the same rule serves reference windows and the current robot batch."""
    b = jnp.sum(jnp.asarray(cmd)[..., None] > jnp.asarray(CMD_BIN_EDGES), axis=-1)
    return b[..., 0] * 25 + b[..., 1] * 5 + b[..., 2]


class Demos:
    """Demo windows with uniform, per-clip-balanced, or robot-command-matched sampling."""

    def __init__(self, directory: str, sim, frames: int, sampling: str = "command"):
        if sampling not in ("window", "clip", "command"):
            raise ValueError(f"unknown AMP sampling mode {sampling!r}")
        files = sorted(glob.glob(os.path.join(directory, "*.npz")))
        assert files, f"no clips in {directory} (bash tools/download_data.sh)"
        feats, starts, start_cmds, start_clips, n = [], [], [], [], 0
        for clip, f in enumerate(files):
            d = np.load(f)
            assert int(d["fps"]) == 50, f
            assert len(d["root_pos"]) >= frames, f"{f}: shorter than the {frames}-frame AMP window"
            x, y, z, w = d["root_quat"].T  # (x, y, z, w) -> the rotation matrix
            R = quat_to_mat(jnp.stack([w, x, y, z], -1))
            assert d["dof_pos"].shape[1] == env.J, f
            q, qd = jnp.asarray(d["dof_pos"]), jnp.asarray(d["dof_vel"])
            S = (jnp.asarray(d["root_pos"]), R, None, jnp.asarray(d["root_ang_vel"]), q, qd)
            feats.append(frame(S, sim.key_positions(S[0], R, q)))
            count = len(x) - frames + 1
            starts.append(np.arange(n, n + count))
            cmd = _centered_mean(_heading_velocity(d["root_quat"], d["root_lin_vel"], d["root_ang_vel"]))
            start_cmds.append(cmd[:count])
            start_clips.append(np.full(count, clip, np.int32))
            n += len(x)
        self.frames = jnp.concatenate(feats, 0)
        self.starts = jnp.asarray(np.concatenate(starts), jnp.int32)
        self.start_cmd = jnp.asarray(np.concatenate(start_cmds), jnp.float32)
        self.window = frames
        self.sampling = sampling
        clips = np.concatenate(start_clips)
        counts = np.bincount(clips, minlength=len(files))
        # First give every file equal mass, then distribute that mass uniformly over its valid windows.
        base = 1.0 / (len(files) * counts[clips])
        self.base_p = jnp.asarray(base / base.sum(), jnp.float32)
        self.demo_bins = command_bins(self.start_cmd).astype(jnp.int32)
        self.demo_hist = jnp.bincount(self.demo_bins, weights=self.base_p, length=CMD_BINS)

    def sample(self, key, B, cmd=None, weights=None):
        """B windows (B, frames, FRAME_DIM). In command mode, match the valid robot batch's command-bin histogram."""
        p = None if self.sampling == "window" else self.base_p
        if self.sampling == "command" and cmd is not None:
            if weights is None:
                weights = jnp.ones((B,), jnp.float32)
            robot_hist = jnp.bincount(command_bins(cmd).astype(jnp.int32), weights=weights, length=CMD_BINS)
            target = (robot_hist + 1e-3) / (robot_hist.sum() + 1e-3 * CMD_BINS)
            ratio = target[self.demo_bins] / jnp.maximum(self.demo_hist[self.demo_bins], 1e-8)
            p = self.base_p * ratio
            p = p / p.sum()
        i = jax.random.choice(key, self.starts, shape=(B,), p=p)
        return self.frames[i[:, None] + jnp.arange(self.window)]


# ---------------------------------------------------------------- the critic
def init(key, frames: int, hidden=(1024, 512)):
    """The critic's parameters (an MLP with ELU on the flattened window, one output), the running normalizer of the frames, the running
    mean scores of the demos and the robot, and the optimizer state."""
    layers = nets.mlp_init(key, [frames * FRAME_DIM, *hidden, 1])
    mask = jax.tree.map(lambda _: False, layers)
    return {"net": layers, "norm": nets.rn_init(FRAME_DIM), "mu": jnp.zeros((2,)), "opt": optim.init(layers, mask), "ramp": jnp.zeros(())}


NORM_CLIP = 10.0  # the normalized frames are clipped, so that an extreme imagined state cannot overflow the critic or its gradient


def normalize(norm, window):
    return jnp.clip(nets.rn_apply(norm, window, eps=1e-2), -NORM_CLIP, NORM_CLIP)


def score(net, norm, window):
    """The critic's score of windows (.., frames, FRAME_DIM) of raw frame features."""
    x = normalize(norm, window).reshape(*window.shape[:-2], -1)
    return nets.mlp_apply(net, x, jax.nn.elu)[..., 0]


def style(st, d, scale: float = 0.0):
    """The style reward in [0, 1] of scores d, from the running mean scores of the demos and the robot.

    scale = 0: centered at the midpoint of the two means, with their half-gap as the scale. The robot's mean then always gets about
    0.12, and the slope is 1 / (2 half-gap): with a gap of about 140 the reward is nearly flat and its gradient through the world
    model nearly 0.
    scale > 0: centered at the robot's mean score, with this fixed scale: the robot's mean gets 0.5, and the slope where the robot
    is stays 1 / (2 scale) whatever the gap. (Not centered at the midpoint with a capped scale: the robot would sit deep in the
    saturated tail.)"""
    mu_d, mu_r = st["mu"][0], st["mu"][1]
    if scale > 0:
        return 0.5 * (1 + jnp.tanh((d - mu_r) / scale))
    m, s = (mu_d + mu_r) / 2, jnp.maximum((mu_d - mu_r) / 2, SCORE_FLOOR)
    return 0.5 * (1 + jnp.tanh((d - m) / s))


def loss(net, norm, demo, robot, wt, key):
    """WGAN-GP loss of the critic on windows of the demos and of the robot (B, frames, FRAME_DIM) and the statistics; wt (B,) weighs the
    robot windows (0: not usable) and, by pairs, the interpolates."""
    xd, xr = normalize(norm, demo), normalize(norm, robot)
    f = lambda x: nets.mlp_apply(net, x.reshape(x.shape[0], -1), jax.nn.elu)[:, 0]  # noqa: E731
    d_demo, d_robot = f(xd), f(xr)
    eps = jax.random.uniform(key, (xd.shape[0], 1, 1))
    xh = (eps * xd + (1 - eps) * xr).reshape(xd.shape[0], -1)
    g = jax.vmap(jax.grad(lambda x: nets.mlp_apply(net, x[None], jax.nn.elu)[0, 0]))(xh)
    n = jnp.maximum(wt.sum(), 1.0)
    gp = GP_WEIGHT * jnp.sum(wt * (jnp.linalg.norm(g, axis=-1) - 1.0) ** 2) / n
    d_robot = jnp.sum(wt * d_robot) / n
    total = d_robot - d_demo.mean() + DRIFT * jnp.mean(d_demo**2) + gp
    return total, {"d_demo": d_demo.mean(), "d_robot": d_robot, "gp": gp}


def train_step(st, demo, robot, wt, key, lr: float):
    """One critic step on a batch of demo and robot windows; the robot windows with weight 0 take no part."""
    (_, aux), grads = jax.value_and_grad(loss, has_aux=True)(st["net"], st["norm"], demo, robot, wt, key)
    grads, _ = optim.clip_by_global_norm(grads, 1.0)
    net, opt = optim.step(st["net"], grads, st["opt"], jax.tree.map(lambda _: False, st["net"]), lr, betas=(0.5, 0.9))
    norm = nets.rn_update(st["norm"], robot.reshape(-1, robot.shape[-1]), weights=jnp.repeat(wt, robot.shape[1]))
    first = (st["mu"][0] == 0) & (st["mu"][1] == 0)
    now = jnp.stack([aux["d_demo"], aux["d_robot"]])
    live = wt.sum() > 0  # no usable robot window: the scores of this step say nothing about the robot
    mu = jnp.where(live, jnp.where(first, now, EMA * st["mu"] + (1 - EMA) * now), st["mu"])
    return {**st, "net": net, "opt": opt, "norm": norm, "mu": mu}, aux
