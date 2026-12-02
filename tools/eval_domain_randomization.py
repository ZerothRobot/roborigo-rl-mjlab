"""Fixed-start domain-randomization stress evaluation for an exported RL policy.

This is evaluation-only: it never changes the Actor contract, checkpoint or training
configuration. It uses fixed commands and first-episode metrics so training curriculum
levels are not mistaken for independently measured terrain capability.

Example (from the repository root, on the GPU workstation):
  .venv/bin/python tools/eval_domain_randomization.py \
    --ckpt backups/terrain-scratch-82250/checkpoints/actor-82250.npz \
    --run backups/terrain-scratch-82250/logs --suite full
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import time
from dataclasses import dataclass

import jax
import jax.numpy as jnp
import numpy as np

from roborigo_rl_jax import env, nets
from roborigo_rl_jax.evaluate import load
from roborigo_rl_jax.rot import axis_angle_to_mat, mat_to_quat, mm3, so3_exp
from roborigo_rl_jax.sim import Sim, unflatten
from roborigo_rl_jax.terrain import TERRAIN_TYPES

MAX_DELAY = 4  # 80 ms at 50 Hz
BASE_NOISE = np.concatenate((np.full(3, .2), np.full(3, .05), np.zeros(3),
                             np.full(env.J, .01), np.full(env.J, .5), np.zeros(env.J))).astype(np.float32)
PROFILE_KEYS = (
    "mass_lo", "mass_hi", "inertia_lo", "inertia_hi", "armature_lo", "armature_hi",
    "motor_lo", "motor_hi", "kp_lo", "kp_hi", "kd_lo", "kd_hi", "fs_lo", "fs_hi", "fd_lo", "fd_hi",
    "mu_lo", "mu_hi", "com_xy", "com_z", "payload_lo", "payload_hi", "target_encoder_bias",
    "train_noise", "gyro_bias", "gyro_noise", "attitude_bias", "attitude_noise", "encoder_bias", "encoder_noise", "qd_noise",
    "obs_delay_lo", "obs_delay_hi", "act_delay_lo", "act_delay_hi", "obs_drop", "act_drop", "action_noise",
    "push_rate", "push_linear", "push_angular", "initial_tilt", "initial_joint", "initial_velocity",
)


def profile(**kw):
    """Full dynamic profile; zero-width ranges disable one randomization factor."""
    p = {k: 0.0 for k in PROFILE_KEYS}
    p.update(mass_lo=1., mass_hi=1., inertia_lo=1., inertia_hi=1., armature_lo=1., armature_hi=1.,
             motor_lo=1., motor_hi=1., kp_lo=1., kp_hi=1., kd_lo=1., kd_hi=1.,
             fs_lo=1., fs_hi=1., fd_lo=1., fd_hi=1., mu_lo=1., mu_hi=1.)
    unknown = set(kw) - set(PROFILE_KEYS)
    if unknown:
        raise ValueError(f"unknown profile keys: {sorted(unknown)}")
    p.update(kw)
    return p


def training_dynamics(**kw):
    p = dict(mass_lo=.9, mass_hi=1.1, inertia_lo=.9, inertia_hi=1.1, armature_lo=.95, armature_hi=1.05,
             motor_lo=.95, motor_hi=1.05, kp_lo=.95, kp_hi=1.05, kd_lo=.95, kd_hi=1.05,
             fs_lo=.9, fs_hi=1.1, fd_lo=.9, fd_hi=1.1, mu_lo=.3, mu_hi=1.2,
             com_xy=.025, com_z=.03, target_encoder_bias=.015, train_noise=1., obs_delay_hi=1, act_delay_hi=1)
    p.update(kw)
    return p


def wide_dynamics(**kw):
    p = training_dynamics(mass_lo=.85, mass_hi=1.15, inertia_lo=.85, inertia_hi=1.15,
                          armature_lo=.9, armature_hi=1.1, motor_lo=.85, motor_hi=1.05,
                          kp_lo=.85, kp_hi=1.1, kd_lo=.8, kd_hi=1.2, fs_lo=.8, fs_hi=1.2, fd_lo=.8, fd_hi=1.2,
                          mu_lo=.2, mu_hi=1.3, com_xy=.04, com_z=.04, payload_hi=.35, target_encoder_bias=.03)
    p.update(kw)
    return p


PROFILES = {
    "nominal": profile(),
    "training_dr": profile(**training_dynamics()),
    "wide_dynamics": profile(**wide_dynamics(train_noise=0.)),
    "low_friction": profile(mu_lo=.15, mu_hi=.35),
    "weak_motors": profile(motor_lo=.7, motor_hi=.9, kp_lo=.85, kp_hi=1.),
    "sensor_noise": profile(**training_dynamics(gyro_bias=.04, gyro_noise=.025, attitude_bias=.025, attitude_noise=.01,
                                                encoder_bias=.025, encoder_noise=.006, qd_noise=.2)),
    "delay_20ms_nominal": profile(obs_delay_lo=1, obs_delay_hi=1, act_delay_lo=1, act_delay_hi=1),
    "delay_40ms_nominal": profile(obs_delay_lo=2, obs_delay_hi=2, act_delay_lo=2, act_delay_hi=2),
    "obs_delay_20ms": profile(**training_dynamics(obs_delay_lo=1, obs_delay_hi=1)),
    "act_delay_20ms": profile(**training_dynamics(act_delay_lo=1, act_delay_hi=1)),
    "delay_20ms": profile(**training_dynamics(obs_delay_lo=1, obs_delay_hi=1, act_delay_lo=1, act_delay_hi=1)),
    "obs_delay_40ms": profile(**training_dynamics(obs_delay_lo=2, obs_delay_hi=2)),
    "act_delay_40ms": profile(**training_dynamics(act_delay_lo=2, act_delay_hi=2)),
    "delay_40ms": profile(**training_dynamics(obs_delay_lo=2, obs_delay_hi=2, act_delay_lo=2, act_delay_hi=2)),
    "delay_jitter_80ms": profile(**training_dynamics(obs_delay_hi=4, act_delay_hi=4)),
    "packet_loss": profile(**training_dynamics(obs_delay_lo=1, obs_delay_hi=2, act_delay_lo=1, act_delay_hi=2,
                                               obs_drop=.02, act_drop=.02, action_noise=.015)),
    "external_pushes": profile(**training_dynamics(push_rate=.15, push_linear=.65, push_angular=.6)),
    "combined_moderate": profile(**training_dynamics(
        gyro_bias=.025, gyro_noise=.015, attitude_bias=.015, attitude_noise=.006, encoder_bias=.015, encoder_noise=.004, qd_noise=.12,
        obs_delay_hi=2, act_delay_hi=2, obs_drop=.005, act_drop=.005, action_noise=.008,
        push_rate=.08, push_linear=.4, push_angular=.35, initial_tilt=.025, initial_joint=.01, initial_velocity=.03)),
    "combined_moderate_no_delay": profile(**training_dynamics(
        gyro_bias=.025, gyro_noise=.015, attitude_bias=.015, attitude_noise=.006, encoder_bias=.015, encoder_noise=.004, qd_noise=.12,
        obs_drop=.005, act_drop=.005, action_noise=.008,
        push_rate=.08, push_linear=.4, push_angular=.35, initial_tilt=.025, initial_joint=.01, initial_velocity=.03)),
    "combined_stress": profile(**wide_dynamics(
        gyro_bias=.05, gyro_noise=.03, attitude_bias=.03, attitude_noise=.012, encoder_bias=.03, encoder_noise=.008, qd_noise=.25,
        obs_delay_hi=4, act_delay_hi=4, obs_drop=.02, act_drop=.02, action_noise=.02,
        push_rate=.15, push_linear=.75, push_angular=.7, initial_tilt=.07, initial_joint=.025, initial_velocity=.08)),
}


@dataclass
class Case:
    name: str
    labels: list
    levels: np.ndarray
    types: np.ndarray
    commands: np.ndarray
    yaws: np.ndarray


def flat_case(n_per: int, smoke=False):
    commands = [
        ("stand", (0., 0., 0.)), ("forward_035", (.35, 0., 0.)),
        ("forward_080", (.8, 0., 0.)), ("forward_100_overspeed", (1., 0., 0.)),
        ("backward_040", (-.4, 0., 0.)), ("backward_080", (-.8, 0., 0.)),
        ("lateral_left_060", (0., .6, 0.)), ("lateral_right_060", (0., -.6, 0.)),
        ("yaw_left_080", (0., 0., .8)), ("yaw_right_080", (0., 0., -.8)),
        ("diagonal", (.6, .3, .5)),
    ]
    if smoke:
        commands = [commands[i] for i in (0, 2, 6, 8)]
    labels, cmd = [], []
    for name, c in commands:
        for i in range(n_per):
            labels.append({"command_name": name, "command": c, "replicate": i})
            cmd.append(c)
    n = len(labels)
    flat = TERRAIN_TYPES.index("flat")
    return Case("flat", labels, np.zeros(n, np.int32), np.full(n, flat, np.int32),
                np.asarray(cmd, np.float32), np.zeros(n, np.float32))


def terrain_case(n_per: int, levels=(1, 5, 8, 10), smoke=False):
    labels, lev, typ, cmd, yaws = [], [], [], [], []
    level_values = levels[:1] if smoke else levels
    types = TERRAIN_TYPES[:2] if smoke else TERRAIN_TYPES
    for level in level_values:
        for ti, name in enumerate(types):
            for i in range(n_per):
                # Four cardinal travel directions test the whole tile, not only +X.
                yaw = (i % 4) * np.pi / 2
                labels.append({"terrain": name, "level": int(level), "direction": int(i % 4), "replicate": i})
                lev.append(level)
                typ.append(ti)
                cmd.append((.5, 0., 0.))
                yaws.append(yaw)
    return Case("terrain", labels, np.asarray(lev, np.int32), np.asarray(typ, np.int32),
                np.asarray(cmd, np.float32), np.asarray(yaws, np.float32))


def make_world(sim, world, key, p):
    n = sim.N
    ks = jax.random.split(key, 16)
    tile = lambda x: jnp.tile(jnp.asarray(x, jnp.float32)[None], (n,) + (1,) * np.ndim(x))
    uniform = lambda k, lo, hi, shape=(n, 1): jax.random.uniform(k, shape, minval=p[lo], maxval=p[hi])
    mass = uniform(ks[0], "mass_lo", "mass_hi")
    inertia = uniform(ks[1], "inertia_lo", "inertia_hi")
    armature = uniform(ks[2], "armature_lo", "armature_hi")
    motor = uniform(ks[3], "motor_lo", "motor_hi", (n, env.J))
    kp_scale = uniform(ks[4], "kp_lo", "kp_hi", (n, env.J))
    kd_scale = uniform(ks[5], "kd_lo", "kd_hi", (n, env.J))
    fs_scale = uniform(ks[6], "fs_lo", "fs_hi", (n, env.J))
    fd_scale = uniform(ks[7], "fd_lo", "fd_hi", (n, env.J))
    mu = uniform(ks[8], "mu_lo", "mu_hi", (n, 2))
    com = jnp.concatenate((jax.random.uniform(ks[9], (n, 2), minval=-p["com_xy"], maxval=p["com_xy"]),
                           jax.random.uniform(ks[10], (n, 1), minval=-p["com_z"], maxval=p["com_z"])), -1)
    payload = uniform(ks[11], "payload_lo", "payload_hi")
    bias = jax.random.uniform(ks[12], (n, env.J), minval=-p["target_encoder_bias"], maxval=p["target_encoder_bias"])
    body_mass = tile(sim.m.body_mass) * mass
    body_mass = body_mass.at[:, sim.torso].add(payload[:, 0])
    body_inertia = tile(sim.m.body_inertia) * inertia[..., None]
    torso_gain = 1. + payload / jnp.maximum(tile(sim.m.body_mass)[:, sim.torso:sim.torso + 1], 1e-6)
    body_inertia = body_inertia.at[:, sim.torso].mul(torso_gain)
    ipos = tile(sim.m.body_ipos).at[:, sim.torso].add(com)
    friction = tile(sim.m.geom_friction)
    friction = friction.at[:, sim.foot_geoms, 0].set(mu)
    dof_armature = tile(sim.m.dof_armature).at[:, sim.va].set(jnp.asarray(env.ARMATURE)[None] * armature)
    kp, kd = jnp.asarray(env.KP)[None] * kp_scale, jnp.asarray(env.KD)[None] * kd_scale
    effort = jnp.asarray(env.EFFORT)[None] * motor
    fs, fd = jnp.asarray(env.FS)[None] * fs_scale, jnp.asarray(env.FD)[None] * fd_scale
    gainprm = tile(sim.m.actuator_gainprm).at[:, :, 0].set(kp)
    biasprm = tile(sim.m.actuator_biasprm).at[:, :, 1].set(-kp).at[:, :, 2].set(-kd)
    act = env.ActuatorParams(kp, kd, effort, fs, fd)
    rand = jnp.concatenate((mass, inertia, armature, motor.mean(-1, keepdims=True), fs_scale.mean(-1, keepdims=True),
                            fd_scale.mean(-1, keepdims=True), kp_scale.mean(-1, keepdims=True), kd_scale.mean(-1, keepdims=True)), -1)
    return world._replace(body_ipos=ipos, body_mass=body_mass, body_inertia=body_inertia, geom_friction=friction,
                          dof_armature=dof_armature, actuator_gainprm=gainprm, actuator_biasprm=biasprm,
                          actuator_forcerange=jnp.stack((-effort, effort), -1), act=act, bias=bias, rand=rand,
                          obs_delay=jnp.zeros((sim.N,), jnp.int32), act_delay=jnp.zeros((sim.N,), jnp.int32))


def sensor_frame(S, a_last, command, bias, key, p):
    kg, ka, kq, kqd, kb = jax.random.split(key, 5)
    _, R, _, _, q, qd = S
    att_noise = jax.random.normal(ka, (q.shape[0], 3)) * p["attitude_noise"]
    R_meas = mm3(R, so3_exp(bias["attitude"] + att_noise))
    q_meas = q + bias["encoder"] + jax.random.normal(kq, q.shape) * p["encoder_noise"]
    qd_meas = qd + jax.random.normal(kqd, qd.shape) * p["qd_noise"]
    measured = (S[0], R_meas, S[2], S[3], q_meas, qd_meas)
    frame = env.obs_frame(measured, a_last, command)
    gyro = bias["gyro"] + jax.random.normal(kg, (q.shape[0], 3)) * p["gyro_noise"]
    frame = frame.at[:, :3].add(gyro)
    base = BASE_NOISE * jax.random.uniform(kb, frame.shape, minval=-1., maxval=1.) * p["train_noise"]
    return frame + base


def run_batch(sim, case: Case, policies, p, key, seconds):
    n = sim.N
    levels = jnp.asarray(case.levels)
    types = jnp.asarray(case.types)
    commands = jnp.asarray(case.commands)
    yaws = jnp.asarray(case.yaws)
    pi, norm, ode = policies

    def rollout(key, p):
        kw, kr, kb, ko, ks = jax.random.split(key, 5)
        s = sim.init(kr)
        world = make_world(sim, s.world, kw, p)
        origins = (jnp.asarray(sim.course.origins)[levels, types] if sim.course is not None else jnp.zeros((n, 3)))
        # Fixed standing start, independent heading and small initial-state errors.
        tilt = jax.random.uniform(ks, (n, 2), minval=-p["initial_tilt"], maxval=p["initial_tilt"])
        R = mm3(axis_angle_to_mat(jnp.asarray([0., 0., 1.]), yaws),
                so3_exp(jnp.concatenate((tilt, jnp.zeros((n, 1))), -1)))
        quat = mat_to_quat(R)
        q = jnp.asarray(env.DEFAULT_Q)[None] + jax.random.uniform(ko, (n, env.J), minval=-p["initial_joint"], maxval=p["initial_joint"])
        qpos = jnp.concatenate((origins[:, :2], origins[:, 2:3] + env.DEFAULT_HEIGHT, quat, q), -1)
        qvel = jax.random.uniform(kb, (n, sim.m.nv), minval=-p["initial_velocity"], maxval=p["initial_velocity"])
        data = s.data.replace(qpos=qpos, qvel=qvel, qacc_warmstart=jnp.zeros_like(s.data.qacc_warmstart))
        cmd = env.Cmd(commands, jnp.zeros((n,)), jnp.zeros((n,), bool), jnp.linalg.norm(commands, axis=-1) < 1e-6,
                      jnp.full((n,), 1e6), jnp.ones(3, jnp.float32))
        S = unflatten(qpos, qvel)
        c_obs = env.command(cmd, R)
        bias = {"gyro": jax.random.uniform(kb, (n, 3), minval=-p["gyro_bias"], maxval=p["gyro_bias"]),
                "attitude": jax.random.uniform(ko, (n, 3), minval=-p["attitude_bias"], maxval=p["attitude_bias"]),
                "encoder": jax.random.uniform(ks, (n, env.J), minval=-p["encoder_bias"], maxval=p["encoder_bias"])}
        frame = sensor_frame(S, jnp.zeros((n, env.J)), c_obs, bias, key, p)
        obs = jnp.tile(frame, (1, env.HIST))
        frame_buf = jnp.tile(frame[:, None], (1, MAX_DELAY + 1, 1))
        act_buf = jnp.zeros((n, MAX_DELAY + 1, env.J))
        s = s._replace(data=data, world=world, obs=obs, raw_frame=frame, a_last=jnp.zeros((n, env.J)), a_ode=jnp.zeros((n, env.J)),
                       cmd=cmd, c_obs=c_obs, terrain_origin=origins, terrain_level=levels, terrain_type=types,
                       t=jnp.zeros((n,), jnp.int32), was_up=jnp.ones((n,), bool), down=jnp.zeros((n,), bool),
                       push_at=jnp.full((n,), 10 ** 9, jnp.int32))
        z, zb = jnp.zeros((n,)), jnp.zeros((n,), bool)
        metrics = dict(active=jnp.ones((n,), bool), failed=zb, success=zb, fail_step=jnp.zeros((n,), jnp.int32),
                       up_sum=z, up_n=z, lin_sum=z, yaw_sum=z, track_n=z, tilt_max=z, tilt_sum=z, tilt_n=z,
                       height_min=jnp.full((n,), 1e3), sat_sum=z, sat_n=z, qd_max=z, over_speed_sum=z, limit_sum=z, pushes=z,
                       nonfinite=zb)
        carry = (s, metrics, frame_buf, act_buf, frame, jnp.zeros((n, env.J)), bias)

        def body(carry, step_index):
            s, m, frame_buf, act_buf, last_packet, last_exec, bias = carry
            key = jax.random.fold_in(s.key, step_index + 1000)
            kd, ka, kdrop_o, kdrop_a, kpush, kobs, kact = jax.random.split(key, 7)
            o = jnp.clip(nets.rn_apply(norm, s.obs), -10., 10.)
            clean = nets.ode_step(nets.pi_apply(pi, o), s.a_ode, *ode) if ode is not None else nets.pi_apply(pi, o)
            act_buf = jnp.concatenate((act_buf[:, 1:], clean[:, None]), 1)
            act_delay = jax.random.randint(kd, (n,), p["act_delay_lo"], p["act_delay_hi"] + 1)
            ai = (MAX_DELAY - act_delay)[:, None, None]
            executed = jnp.take_along_axis(act_buf, ai, 1)[:, 0]
            drop_a = jax.random.uniform(kdrop_a, (n,)) < p["act_drop"]
            executed = jnp.where(drop_a[:, None], last_exec, executed)
            executed = executed + jax.random.normal(kact, executed.shape) * p["action_noise"]
            old_origin = s.terrain_origin
            old_cmd = s.c_obs
            s1, tr = sim.step(s, executed, clean=clean)
            # Independent root-velocity impulses, added after the training simulator's push logic (disabled here).
            push = (jax.random.uniform(kpush, (n,)) < p["push_rate"] * env.DT) & m["active"]
            kick = jax.random.uniform(kobs, (n, 6), minval=-1., maxval=1.) * jnp.asarray(
                [p["push_linear"], p["push_linear"], 0., p["push_angular"], p["push_angular"], p["push_angular"]])
            qvel = s1.data.qvel.at[:, :6].add(jnp.where(push[:, None], kick, 0.))
            s1 = s1._replace(data=s1.data.replace(qvel=qvel))
            S1 = unflatten(tr.qpos1, tr.qvel1)
            height = S1[0][:, 2] - sim.support_height(S1[0][:, :2], old_origin)
            up = env.is_up(height, S1[1])
            yaw = env.heading(S1[1])
            v = S1[2]
            vb = jnp.stack((jnp.cos(yaw) * v[:, 0] + jnp.sin(yaw) * v[:, 1],
                            -jnp.sin(yaw) * v[:, 0] + jnp.cos(yaw) * v[:, 1]), -1)
            moving = (jnp.linalg.norm(old_cmd[:, :2], axis=-1) + jnp.abs(old_cmd[:, 2])) > .1
            active = m["active"]
            nonfinite = ~(jnp.isfinite(tr.qpos1).all(-1) & jnp.isfinite(tr.qvel1).all(-1))
            disp = jnp.abs(tr.qpos1[:, :2] - old_origin[:, :2])
            edge = (jnp.zeros((n,), bool) if sim.course is None else
                    ((s.t + 1 > 2) & ((disp[:, 0] > sim.course.half * .95) | (disp[:, 1] > sim.course.half * .95))))
            failed_now = active & (tr.terminated | nonfinite)
            success_now = active & ~failed_now & edge
            valid = active & ~failed_now & ~success_now
            track = valid & up & moving
            tilt = jnp.arccos(jnp.clip(S1[1][:, 2, 2], -1., 1.))
            q, qd, target = tr.qpos[:, 7:], tr.qvel[:, 6:], tr.target
            raw_tau = s.world.act.kp * (target - q) - s.world.act.kd * qd
            torque_lim = env.torque_limit(qd, s.world.act)
            sat = (jnp.abs(raw_tau) >= .98 * jnp.maximum(torque_lim, 1e-6)).mean(-1)
            soft_violation = (jnp.clip(sim.q_soft[:, 0] - S1[4], 0., None) +
                              jnp.clip(S1[4] - sim.q_soft[:, 1], 0., None)).sum(-1)
            m = dict(m)
            m["failed"] = m["failed"] | failed_now
            m["success"] = m["success"] | success_now
            m["nonfinite"] = m["nonfinite"] | nonfinite
            m["fail_step"] = jnp.where(failed_now & (m["fail_step"] == 0), step_index + 1, m["fail_step"])
            m["up_sum"] += up * valid
            m["up_n"] += valid
            m["lin_sum"] += jnp.linalg.norm(vb - old_cmd[:, :2], axis=-1) * track
            m["yaw_sum"] += jnp.abs(S1[3][:, 2] - old_cmd[:, 2]) * track
            m["track_n"] += track
            m["tilt_max"] = jnp.maximum(m["tilt_max"], jnp.where(valid, tilt, 0.))
            m["tilt_sum"] += tilt * valid
            m["tilt_n"] += valid
            m["height_min"] = jnp.minimum(m["height_min"], jnp.where(valid, height, 1e3))
            m["sat_sum"] += sat * valid
            m["sat_n"] += valid
            m["qd_max"] = jnp.maximum(m["qd_max"], jnp.where(valid, jnp.max(jnp.abs(S1[5]) / env.VELOCITY_LIMIT, axis=-1), 0.))
            m["over_speed_sum"] += (jnp.abs(S1[5]) > env.VELOCITY_LIMIT).mean(-1) * valid
            m["limit_sum"] += soft_violation * valid
            m["pushes"] += push
            m["active"] = active & ~failed_now & ~success_now
            # Build a delayed, droppable observation packet without exposing privileged terrain.
            S_now = unflatten(s1.data.qpos, s1.data.qvel)
            clean_frame = sensor_frame(S_now, s1.a_last, s1.c_obs, bias, key, p)
            frame_buf = jnp.concatenate((frame_buf[:, 1:], clean_frame[:, None]), 1)
            obs_delay = jax.random.randint(ka, (n,), p["obs_delay_lo"], p["obs_delay_hi"] + 1)
            oi = (MAX_DELAY - obs_delay)[:, None, None]
            packet = jnp.take_along_axis(frame_buf, oi, 1)[:, 0]
            drop_o = jax.random.uniform(kdrop_o, (n,)) < p["obs_drop"]
            packet = jnp.where(drop_o[:, None], last_packet, packet)
            obs = env.push_frame(s.obs, packet)
            s1 = s1._replace(obs=obs)
            return (s1, m, frame_buf, act_buf, packet, executed, bias), None

        result, _ = jax.lax.scan(body, carry, jnp.arange(int(seconds / env.DT), dtype=jnp.int32))
        return result[1]

    return jax.device_get(jax.jit(rollout)(key, {k: jnp.asarray(v, jnp.float32) for k, v in p.items()}))


def summarize(case: Case, m, seconds):
    # Convert metric pytree of arrays into independent per-scenario records.
    rows = []
    fail_step = np.asarray(m["fail_step"])
    for i, label in enumerate(case.labels):
        valid_n = max(float(m["up_n"][i]), 1.)
        track_n = max(float(m["track_n"][i]), 1.)
        rec = dict(label)
        rec.update(n=1, survival_20s=bool(not m["failed"][i]), fall=bool(m["failed"][i]),
                   edge_success=bool(m["success"][i]), unfinished=bool(m["active"][i]),
                   time_to_fall_s=float(fail_step[i] * env.DT) if fail_step[i] else None,
                   up_frac=float(m["up_sum"][i] / valid_n), vel_err=float(m["lin_sum"][i] / track_n),
                   yaw_err=float(m["yaw_sum"][i] / track_n), tilt_max_deg=float(np.degrees(m["tilt_max"][i])),
                   tilt_mean_deg=float(np.degrees(m["tilt_sum"][i] / max(float(m["tilt_n"][i]), 1.))),
                   height_min_m=float(m["height_min"][i]), torque_sat_frac=float(m["sat_sum"][i] / max(float(m["sat_n"][i]), 1.)),
                   qd_over_rated_max=float(m["qd_max"][i]), joint_over_rated_frac=float(m["over_speed_sum"][i] / max(float(m["sat_n"][i]), 1.)),
                   soft_limit_violation_mean=float(m["limit_sum"][i] / valid_n),
                   pushes=float(m["pushes"][i]), nonfinite=bool(m["nonfinite"][i]), seconds=seconds)
        rows.append(rec)
    return rows


def aggregate(rows, keys):
    groups = {}
    for r in rows:
        k = tuple(r[x] for x in keys)
        groups.setdefault(k, []).append(r)
    out = []
    for k, rs in groups.items():
        finite_falls = [r["time_to_fall_s"] for r in rs if r["time_to_fall_s"] is not None]
        item = dict(zip(keys, k))
        item.update(n=len(rs), survival=float(np.mean([r["survival_20s"] for r in rs])),
                    fall_rate=float(np.mean([r["fall"] for r in rs])),
                    edge_success=float(np.mean([r["edge_success"] for r in rs])),
                    unfinished=float(np.mean([r["unfinished"] for r in rs])),
                    mean_time_to_fall_s=float(np.mean(finite_falls)) if finite_falls else None,
                    up_frac=float(np.mean([r["up_frac"] for r in rs])),
                    vel_err=float(np.mean([r["vel_err"] for r in rs])),
                    yaw_err=float(np.mean([r["yaw_err"] for r in rs])),
                    tilt_mean_deg=float(np.mean([r["tilt_mean_deg"] for r in rs])),
                    tilt_p95_deg=float(np.percentile([r["tilt_max_deg"] for r in rs], 95)),
                    height_min_p05_m=float(np.percentile([r["height_min_m"] for r in rs], 5)),
                    torque_sat_frac=float(np.mean([r["torque_sat_frac"] for r in rs])),
                    qd_over_rated_max=float(np.max([r["qd_over_rated_max"] for r in rs])),
                    joint_over_rated_frac=float(np.mean([r["joint_over_rated_frac"] for r in rs])),
                    nonfinite=int(sum(r["nonfinite"] for r in rs)))
        out.append(item)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ckpt", required=True)
    ap.add_argument("--run", required=True, help="directory containing config.json")
    ap.add_argument("--suite", choices=("smoke", "flat", "terrain", "full"), default="full")
    ap.add_argument("--profiles", default="", help="comma-separated profile names; default depends on suite")
    ap.add_argument("--n-per", type=int, default=0, help="replicates per scenario (default 12 flat / 16 terrain)")
    ap.add_argument("--seconds", type=float, default=20.)
    ap.add_argument("--seed", type=int, default=20261202)
    ap.add_argument("--out", default="evaluations/domain-randomization")
    args = ap.parse_args()
    if args.suite == "smoke":
        names = ["nominal", "combined_stress"]
        n_per = args.n_per or 2
        seconds = min(args.seconds, 2.)
    else:
        names = list(PROFILES)
        n_per = args.n_per or (12 if args.suite == "flat" else 16)
        seconds = args.seconds
    if args.profiles:
        names = args.profiles.split(",")
    unknown = set(names) - set(PROFILES)
    if unknown:
        raise ValueError(f"unknown profiles: {sorted(unknown)}")
    # Evaluation-only episode horizon; default remains the original 20 s.
    env.EPISODE_S = float(seconds)
    env.MAX_EPISODE = int(np.ceil(seconds / env.DT))
    cfg = json.load(open(os.path.join(args.run, "config.json")))
    policies = load(args.ckpt, "avg")
    os.makedirs(args.out, exist_ok=True)
    sha = hashlib.sha256(open(args.ckpt, "rb").read()).hexdigest()
    manifest = {"checkpoint": args.ckpt, "checkpoint_sha256": sha, "seconds": seconds, "seed": args.seed,
                "actor_input_dim": env.OBS_DIM, "actor_output_dim": env.J, "profiles": names,
                "profile_parameters": {k: PROFILES[k] for k in names}, "jax_devices": [str(x) for x in jax.devices()]}
    with open(os.path.join(args.out, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print("MANIFEST", json.dumps(manifest), flush=True)
    suites = ("flat", "terrain") if args.suite in ("smoke", "full") else (args.suite,)
    for suite in suites:
        case = flat_case(n_per, args.suite == "smoke") if suite == "flat" else terrain_case(n_per, smoke=args.suite == "smoke")
        sim = Sim(len(case.labels), cfg.get("nconmax", 64), cfg.get("njmax", 640), cfg["walk_dir"], cfg["floor_dir"],
                  False, 123, 0., 0., False, nccdmax=cfg.get("nccdmax", 0), terrain=(suite == "terrain"))
        all_path = os.path.join(args.out, f"{suite}-episodes.jsonl")
        agg_path = os.path.join(args.out, f"{suite}-summary.jsonl")
        open(all_path, "w").close()
        open(agg_path, "w").close()
        for pi, name in enumerate(names):
            start = time.time()
            key = jax.random.PRNGKey(args.seed + pi * 1009 + (0 if suite == "flat" else 500000))
            metrics = run_batch(sim, case, policies, PROFILES[name], key, seconds)
            rows = summarize(case, metrics, seconds)
            for r in rows:
                r["profile"] = name
            keys = ["command_name"] if suite == "flat" else ["terrain", "level"]
            agg = aggregate(rows, keys)
            for r in agg:
                r["profile"] = name
            with open(all_path, "a") as f:
                for r in rows:
                    f.write(json.dumps(r) + "\n")
            with open(agg_path, "a") as f:
                for r in agg:
                    f.write(json.dumps(r) + "\n")
            overall = aggregate(rows, [])[0]
            overall = {k: overall[k] for k in ("n", "survival", "fall_rate", "edge_success", "up_frac", "vel_err", "yaw_err", "torque_sat_frac", "nonfinite")}
            print("PROFILE", suite, name, json.dumps(overall), f"wall_s={time.time() - start:.1f}", flush=True)
            for r in agg:
                print("SUMMARY", suite, name, json.dumps(r), flush=True)
        del sim
        jax.clear_caches()
    print("DONE", args.out, flush=True)


if __name__ == "__main__":
    main()
