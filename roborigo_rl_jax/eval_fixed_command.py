"""Fixed-command, fixed-start evaluation of a checkpoint in the MJX training engine.

Mirrors the web evaluation protocol: standing keyframe (qpos z=env.DEFAULT_HEIGHT, identity quaternion,
env.DEFAULT_Q, zero velocities), a constant body-frame command, no pushes, no command redraw.
Used to compare against roborigo-web's MuJoCo WASM results scenario by scenario.
"""
import argparse
import json
import os

import jax
import jax.numpy as jnp
import numpy as np

from . import env, nets
from .evaluate import load
from .sim import Sim, unflatten
from .rot import mv3, tr3


def main():
    p = argparse.ArgumentParser()
    p.add_argument("ckpt")
    p.add_argument("--run", default="runs/roborigo-rl-jax-8192-curriculum-10h-v2")
    p.add_argument("--n", type=int, default=16)
    p.add_argument("--seconds", type=float, default=10.0)
    p.add_argument("--which", default="avg")
    p.add_argument("--out", default=".tmp/mjx-fixed-command.json")
    p.add_argument("--only", default="")
    p.add_argument("--trace", type=int, default=0)
    p.add_argument("--nominal", action="store_true", help="disable domain randomization and observation noise")
    p.add_argument("--motor912000", action="store_true", help="use the 912000-era 263.25/240 rpm no-load speeds")
    a = p.parse_args()
    if a.motor912000:
        rpm = 2 * np.pi / 60
        env.NO_LOAD_SPEED = np.array([(9477.0 / 36.0 if env._group(n) == "leg" else 240.0) * rpm for n in env.DOF], np.float32)
        env.X2 = env.NO_LOAD_SPEED
    cfg = json.load(open(os.path.join(a.run, "config.json")))
    sim = Sim(a.n, cfg.get("nconmax", 64), cfg.get("njmax", 640), cfg["walk_dir"], cfg["floor_dir"],
              False, 123, 0.0, 0.0, False, nccdmax=cfg.get("nccdmax", 0))  # fmt: skip
    pi, norm, ode = load(a.ckpt, a.which)
    step = jax.jit(sim.step)
    view_at = jax.jit(lambda qpos, qvel: sim.view_state(unflatten(qpos, qvel)))

    @jax.jit
    def act(obs, a_ode):
        o = jnp.clip(nets.rn_apply(norm, obs), -10.0, 10.0)
        out = nets.pi_apply(pi, o)
        return nets.ode_step(out, a_ode, *ode) if ode is not None else out

    standing = np.concatenate(([0.0, 0.0, env.DEFAULT_HEIGHT, 1.0, 0.0, 0.0, 0.0], np.asarray(env.DEFAULT_Q)))
    scenarios = [("stand", [0.0, 0.0, 0.0]), ("forward_035", [0.35, 0.0, 0.0]), ("forward_04", [0.4, 0.0, 0.0]),
                 ("forward_08", [0.8, 0.0, 0.0]), ("backward_04", [-0.4, 0.0, 0.0]), ("lateral_03", [0.0, 0.3, 0.0]),
                 ("lateral_06", [0.0, 0.6, 0.0]), ("yaw_08", [0.0, 0.0, 0.8]), ("diagonal", [0.6, 0.3, 0.5])]  # fmt: skip
    steps = int(a.seconds / env.DT)
    results = []
    for name, command in scenarios:
        if a.only and name not in a.only.split(","):
            continue
        s = sim.init(jax.random.PRNGKey(0))
        if a.nominal:
            m = sim.m
            tile = lambda x: jnp.tile(jnp.asarray(x, jnp.float32)[None], (a.n,) + (1,) * np.ndim(x))  # noqa: E731
            kp = jnp.tile(jnp.asarray(env.KP, jnp.float32)[None], (a.n, 1))
            kd = jnp.tile(jnp.asarray(env.KD, jnp.float32)[None], (a.n, 1))
            effort = jnp.tile(jnp.asarray(env.EFFORT, jnp.float32)[None], (a.n, 1))
            fs = jnp.tile(jnp.asarray(env.FS, jnp.float32)[None], (a.n, 1))
            fd = jnp.tile(jnp.asarray(env.FD, jnp.float32)[None], (a.n, 1))
            w = s.world._replace(body_ipos=tile(m.body_ipos), body_mass=tile(m.body_mass), body_inertia=tile(m.body_inertia),
                                 geom_friction=tile(m.geom_friction), geom_solref=tile(m.geom_solref), dof_armature=tile(m.dof_armature),
                                 dof_damping=tile(m.dof_damping),
                                 actuator_gainprm=tile(m.actuator_gainprm).at[:, :, 0].set(kp),
                                 actuator_biasprm=tile(m.actuator_biasprm).at[:, :, 1].set(-kp).at[:, :, 2].set(-kd),
                                 actuator_forcerange=jnp.stack((-effort, effort), -1),
                                 act=env.ActuatorParams(kp, kd, effort, fs, fd), bias=jnp.zeros((a.n, env.J)),
                                 rand=jnp.ones((a.n, 8)))  # fmt: skip
            s = s._replace(world=w)
        qpos = jnp.tile(jnp.asarray(standing, jnp.float32), (a.n, 1))
        qvel = jnp.zeros((a.n, sim.m.nv), jnp.float32)
        data = s.data.replace(qpos=qpos, qvel=qvel)
        vel = jnp.tile(jnp.asarray(command, jnp.float32), (a.n, 1))
        cmd = env.Cmd(vel, jnp.zeros((a.n,)), jnp.zeros((a.n,), bool), jnp.zeros((a.n,), bool),
                      jnp.full((a.n,), 1e6), jnp.ones(3, jnp.float32))  # fmt: skip
        S = unflatten(qpos, qvel)
        c_obs = env.command(cmd, S[1])
        _, _, phase_obs = env.gait_state(jnp.zeros((a.n,), jnp.int32), c_obs, jnp.zeros((a.n,), bool))
        gyro = mv3(tr3(S[1]), S[3])
        frame = env.obs_frame(S, jnp.zeros((a.n, env.J)), c_obs, phase_obs=phase_obs, gyro=gyro)
        s = s._replace(data=data, cmd=cmd, c_obs=c_obs, obs=jnp.tile(frame, (1, env.HIST)),
                       raw_obs=jnp.tile(frame[:, None], (1, 2, 1)), delay=jnp.zeros((a.n, 4), jnp.int32), gyro=gyro,
                       a_last=jnp.zeros((a.n, env.J)), a_ode=jnp.zeros((a.n, env.J)),
                       target_hist=jnp.zeros((a.n, 2, env.J)),
                       act_delay=jnp.zeros((a.n, env.J), jnp.int32) if a.nominal else s.act_delay,
                       act_fresh=jnp.full((a.n,), 2, jnp.int32),
                       t=jnp.zeros((a.n,), jnp.int32), was_up=jnp.ones((a.n,), bool),
                       down=jnp.zeros((a.n,), bool), push_t=jnp.zeros((a.n,), jnp.int32), push_at=jnp.full((a.n,), 10**9, jnp.int32))  # fmt: skip
        trace = []
        rec = []
        fell_at = None
        for k in range(steps):
            a_step = act(s.obs, s.a_ode)
            s, tr = step(s, a_step)
            if a.nominal:
                S2 = unflatten(s.data.qpos, s.data.qvel)
                clean_cmd = env.command(s.cmd, S2[1])
                _, _, clean_phase = env.gait_state(s.t, clean_cmd, ~s.was_up)
                clean = env.obs_frame(S2, s.a_last, clean_cmd, phase_obs=clean_phase)
                s = s._replace(obs=s.obs.at[:, -(env.OBS_DIM // env.HIST):].set(clean))
            jax.block_until_ready(s.data.qpos)
            if k < a.trace:
                view = view_at(s.data.qpos, s.data.qvel)
                phase_now = env.gait_state(s.t, s.c_obs, ~s.was_up)[0]
                rec.append({"qpos": np.asarray(s.data.qpos[0]), "qvel": np.asarray(s.data.qvel[0]),
                            "action": np.asarray(a_step[0]), "obs": np.asarray(s.obs[0]),
                            "foot_h": np.asarray(view.kin.foot_h[0]), "foot_up_z": np.asarray(view.kin.foot_up[0, :, 2]),
                            "phase": np.asarray(phase_now[0]), "swing_target": np.asarray(view.swing_target[0]),
                            "contact": np.asarray(tr.contact[0]), "weighted_parts": np.asarray(tr.parts[0])})
            S1 = unflatten(s.data.qpos, s.data.qvel)
            height = np.asarray(S1[0][:, 2])
            tilt = np.asarray(1 - 2 * (S1[0][:, 4] ** 2 + S1[0][:, 5] ** 2))
            yaw = np.asarray(env.heading(S1[1]))
            v = np.asarray(S1[2])
            vx = np.cos(yaw) * v[:, 0] + np.sin(yaw) * v[:, 1]
            up = np.asarray(env.is_up(S1[0][:, 2], S1[1]))
            trace.append({"t": round((k + 1) * env.DT, 3), "h": float(height.mean()), "h_min": float(height.min()),
                          "up": float(up.mean()), "vx": float(vx.mean()),
                          "tilt_max_deg": float(np.degrees(np.arccos(np.clip(tilt, -1, 1)).max()))})  # fmt: skip
            if fell_at is None and (up.mean() < 0.5 or height.mean() < 0.18):
                fell_at = (k + 1) * env.DT
            if not np.isfinite(height).all():
                fell_at = (k + 1) * env.DT
                break
        results.append({"name": name, "command": command, "fell_at_s": fell_at,
                        "final": trace[-1], "trace": trace[::25]})  # fmt: skip
        if rec:
            np.savez(f".tmp/trace-{name}.npz", **{k: np.stack([r[k] for r in rec]) for k in rec[0]})
        print(f"{name:14s} {'FALL ' + str(round(fell_at, 2)) if fell_at else 'OK'}  final={trace[-1]}", flush=True)
    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    with open(a.out, "w") as f:
        json.dump({"ckpt": a.ckpt, "scenarios": results}, f, indent=2)


if __name__ == "__main__":
    main()
