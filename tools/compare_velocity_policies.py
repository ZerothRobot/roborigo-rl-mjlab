"""Compare RoboRigo velocity policies under identical MJX physics and fixed commands.

The old Web AMP policy keeps its own 5x72 term-major observations, scaling and direct
absolute joint targets. The RL-JAX checkpoint keeps its own normalized 4x72
observations and ODE action integrator. Both target streams enter the same Sim,
nominal robot, PD controller, torque-speed curve, collision geometry and reset state.

Example:
  python tools/compare_velocity_policies.py \
    --run runs/roborigo-rl-jax-8192-curriculum-10h-v2-best \
    --checkpoint runs/roborigo-rl-jax-8192-curriculum-10h-v2-best/ckpt/0259.npz \
    --old-onnx ../roborigo-web/public/policies/origo/velocity/origo-amp.onnx
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path

os.environ.setdefault("XLA_PYTHON_CLIENT_PREALLOCATE", "false")

import jax
import jax.numpy as jnp
import numpy as np
import onnxruntime as ort

from roborigo_rl_jax import env, nets
from roborigo_rl_jax.evaluate import load
from roborigo_rl_jax.rot import mv3, tr3
from roborigo_rl_jax.sim import Sim, unflatten

ROOT = Path(__file__).resolve().parents[1]
DT = env.DT
WARMUP_SECONDS = 1.0
FALL_HEIGHT = 0.18
FALL_TILT = np.pi / 3
OLD_DEFAULT = np.asarray([-.10, 0, 0, .30, -.20, 0, .10, 0, 0, -.30, .20, 0, 0, -.15, .05, 0, .60, .15, -.05, 0, -.60], np.float32)
OLD_SCALE = np.asarray([.125 if ("thigh_pitch" in n or "knee" in n) else .0625 if ("thigh_roll" in n or "thigh_yaw" in n or "torso" in n) else .25 if "ankle" in n else 1 / 12 for n in env.DOF], np.float32)
# Old thigh_roll action scaling differs from RL-JAX. The old absolute target is
# constructed first, then mapped through env.ACTION_SCALE so Sim receives that
# exact target despite the two policies' different action parameterizations.

SCENARIOS = [
    {"name": "stand", "label": "静止站立", "command": [0, 0, 0], "seconds": 8, "scope": "common"},
    {"name": "forward_04", "label": "前进 0.4", "command": [.4, 0, 0], "seconds": 10, "scope": "common"},
    {"name": "forward_08", "label": "前进 0.8", "command": [.8, 0, 0], "seconds": 10, "scope": "common"},
    {"name": "backward_04", "label": "后退 0.4", "command": [-.4, 0, 0], "seconds": 10, "scope": "common"},
    {"name": "lateral_03", "label": "左移 0.3", "command": [0, .3, 0], "seconds": 10, "scope": "common"},
    {"name": "lateral_06", "label": "左移 0.6", "command": [0, .6, 0], "seconds": 10, "scope": "common"},
    {"name": "yaw_08", "label": "左转 0.8", "command": [0, 0, .8], "seconds": 10, "scope": "common"},
    {"name": "diagonal", "label": "斜向+转向", "command": [.6, .3, .5], "seconds": 10, "scope": "common"},
    {"name": "combined_common_max", "label": "共同范围组合上限", "command": [.8, .6, .8], "seconds": 10, "scope": "common"},
    {"name": "forward_12", "label": "前进 1.2（新模型训练外）", "command": [1.2, 0, 0], "seconds": 10, "scope": "extended"},
    {"name": "forward_15", "label": "前进 1.5（新模型训练外）", "command": [1.5, 0, 0], "seconds": 10, "scope": "extended"},
    {"name": "yaw_12", "label": "左转 1.2（新模型训练外）", "command": [0, 0, 1.2], "seconds": 10, "scope": "extended"},
]


def sha256(path: Path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rounded(value):
    return None if value is None or not np.isfinite(value) else round(float(value), 7)


def nominal_world(sim: Sim, world):
    """Remove domain randomization; use 0.9 foot friction to match the old Web floor."""
    m, n = sim.m, sim.N

    def tile(x):
        x = jnp.asarray(x, jnp.float32)
        return jnp.tile(x[None], (n,) + (1,) * x.ndim)

    kp, kd, effort = tile(env.KP), tile(env.KD), tile(env.EFFORT)
    fs, fd = tile(env.FS), tile(env.FD)
    friction = tile(m.geom_friction).at[:, sim.foot_geoms, 0].set(.9)
    gainprm = tile(m.actuator_gainprm).at[:, :, 0].set(kp)
    biasprm = tile(m.actuator_biasprm).at[:, :, 1].set(-kp).at[:, :, 2].set(-kd)
    return world._replace(
        body_ipos=tile(m.body_ipos), body_mass=tile(m.body_mass), body_inertia=tile(m.body_inertia),
        geom_friction=friction, dof_armature=tile(m.dof_armature), actuator_gainprm=gainprm,
        actuator_biasprm=biasprm, actuator_forcerange=jnp.stack((-effort, effort), -1),
        act=env.ActuatorParams(kp, kd, effort, fs, fd), bias=jnp.zeros((n, env.J), jnp.float32),
        rand=jnp.ones((n, 8), jnp.float32))


def fixed_initial_state(sim: Sim, scenarios):
    n = len(scenarios)
    state = sim.init(jax.random.PRNGKey(123))
    world = nominal_world(sim, state.world)
    commands = jnp.asarray([s["command"] for s in scenarios], jnp.float32)
    zeros_n = jnp.zeros((n,), jnp.float32)
    zeros_b = jnp.zeros((n,), bool)
    qpos = jnp.concatenate((
        jnp.zeros((n, 2)), jnp.full((n, 1), env.DEFAULT_HEIGHT),
        jnp.tile(jnp.asarray([1., 0., 0., 0.]), (n, 1)),
        jnp.tile(jnp.asarray(env.DEFAULT_Q), (n, 1))), axis=-1)
    data = state.data.replace(qpos=qpos, qvel=jnp.zeros_like(state.data.qvel), qacc_warmstart=jnp.zeros_like(state.data.qacc_warmstart))
    cmd = env.Cmd(commands, zeros_n, zeros_b, zeros_b, jnp.full((n,), 1e6), jnp.ones((3,), jnp.float32))
    state = state._replace(
        data=data, world=world, a_last=jnp.zeros((n, env.J)), a_ode=jnp.zeros((n, env.J)),
        cmd=cmd, c_obs=commands, t=jnp.zeros((n,), jnp.int32), was_up=jnp.ones((n,), bool),
        down=zeros_b, push_t=jnp.zeros((n,), jnp.int32), push_at=jnp.full((n,), 10**9, jnp.int32),
        ep_sums=jnp.zeros((n, len(env.TERMS))))
    S = unflatten(qpos, data.qvel)
    frame = env.obs_frame(S, state.a_last, commands, None)
    return state._replace(obs=jnp.tile(frame, (1, env.HIST)))


def body_metrics(qpos, qvel):
    w, x, y, z = (qpos[..., i] for i in range(3, 7))
    vx, vy, vz = (qvel[..., i] for i in range(3))
    r00, r01, r02 = 1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)
    r10 = 2 * (x * y + w * z)
    r11, r12 = 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)
    r20, r21 = 2 * (x * z - w * y), 2 * (y * z + w * x)
    r22 = 1 - 2 * (x * x + y * y)
    bx = r00 * vx + r10 * vy + r20 * vz
    by = r01 * vx + r11 * vy + r21 * vz
    tilt = np.arccos(np.clip(r22, -1, 1))
    return bx, by, qvel[..., 5], tilt


def summarize(scenarios, recording):
    qpos, qvel, target = recording["qpos"], recording["qvel"], recording["target"]
    q, dq = qpos[..., 7:], qvel[..., 6:]
    vx, vy, wz, tilt = body_metrics(qpos, qvel)
    kp, kd, effort = env.KP, env.KD, env.EFFORT
    requested = kp * (target - q) - kd * dq
    slope = np.clip(-effort / np.maximum(env.X2 - env.X1, 1e-6) * (np.abs(dq) - env.X1) + effort, 0, None)
    limit = np.where(np.abs(dq) < env.X1, effort, slope)
    torque = np.clip(requested, -limit, limit)
    ddq = np.concatenate((dq[:1] * 0, np.diff(dq, axis=0) / DT), axis=0)
    results = []
    for i, scenario in enumerate(scenarios):
        ticks = round(scenario["seconds"] / DT)
        sl = slice(0, ticks)
        failure = (recording["terminated"][sl, i] | recording["diverged"][sl, i] |
                   (tilt[sl, i] > FALL_TILT) | (qpos[sl, i, 2] < FALL_HEIGHT) |
                   ~np.isfinite(qpos[sl, i]).all(-1) | ~np.isfinite(qvel[sl, i]).all(-1))
        fell = bool(failure.any())
        fall_index = int(np.argmax(failure)) if fell else ticks - 1
        survival = (fall_index + 1) * DT if fell else scenario["seconds"]
        valid = (np.arange(ticks) >= round(WARMUP_SECONDS / DT)) & (np.arange(ticks) <= fall_index)
        if not valid.any():
            valid = np.arange(ticks) <= fall_index
        command = np.asarray(scenario["command"])
        ex = vx[sl, i][valid] - command[0]
        ey = vy[sl, i][valid] - command[1]
        ew = wz[sl, i][valid] - command[2]
        xy = np.hypot(ex, ey)
        tq = torque[sl, i][valid]
        spd = dq[sl, i][valid]
        acc = ddq[sl, i][valid]
        final_qpos = qpos[fall_index, i]
        final_tilt = tilt[fall_index, i]
        result = {
            "name": scenario["name"], "label": scenario["label"], "scope": scenario["scope"],
            "command": scenario["command"], "requested_seconds": scenario["seconds"],
            "survival_seconds": rounded(survival), "completed": not fell, "fell": fell,
            "settled_samples": int(valid.sum()),
            "mean_xy_error_m_s": rounded(xy.mean()), "xy_rmse_m_s": rounded(np.sqrt(np.mean(xy ** 2))),
            "mean_vx_abs_error_m_s": rounded(np.abs(ex).mean()), "mean_vy_abs_error_m_s": rounded(np.abs(ey).mean()),
            "mean_yaw_abs_error_rad_s": rounded(np.abs(ew).mean()),
            "actual_vx_m_s": rounded(vx[sl, i][valid].mean()), "actual_vy_m_s": rounded(vy[sl, i][valid].mean()),
            "actual_yaw_rad_s": rounded(wz[sl, i][valid].mean()),
            "mean_tilt_deg": rounded(np.rad2deg(tilt[sl, i][valid]).mean()),
            "max_tilt_deg": rounded(np.rad2deg(tilt[sl, i][valid]).max()),
            "mean_height_m": rounded(qpos[sl, i, 2][valid].mean()), "min_height_m": rounded(qpos[sl, i, 2][valid].min()),
            "torque_rms_nm": rounded(np.sqrt(np.mean(tq ** 2))), "torque_peak_nm": rounded(np.abs(tq).max()),
            "joint_speed_rms_rad_s": rounded(np.sqrt(np.mean(spd ** 2))),
            "joint_accel_rms_rad_s2": rounded(np.sqrt(np.mean(acc ** 2))),
            "mean_abs_mechanical_power_w": rounded(np.abs(tq * spd).sum(-1).mean()),
            "distance_m": rounded(np.hypot(final_qpos[0], final_qpos[1])),
            "final": {"x": rounded(final_qpos[0]), "y": rounded(final_qpos[1]), "height": rounded(final_qpos[2]),
                      "tilt": rounded(final_tilt), "quat": [rounded(v) for v in final_qpos[3:7]]},
        }
        results.append(result)
    return results


def aggregate(results, scope):
    selected = [r for r in results if r["scope"] == scope]
    completed = [r for r in selected if r["completed"]]

    def metric(key):
        values = [r[key] for r in completed if r[key] is not None]
        return rounded(np.mean(values)) if values else None

    return {
        "scenarios": len(selected), "completed": len(completed), "survival_rate": rounded(len(completed) / len(selected)) if selected else None,
        "mean_xy_error_m_s": metric("mean_xy_error_m_s"), "mean_yaw_abs_error_rad_s": metric("mean_yaw_abs_error_rad_s"),
        "mean_tilt_deg": metric("mean_tilt_deg"), "torque_rms_nm": metric("torque_rms_nm"),
        "joint_speed_rms_rad_s": metric("joint_speed_rms_rad_s"), "joint_accel_rms_rad_s2": metric("joint_accel_rms_rad_s2"),
        "mean_abs_mechanical_power_w": metric("mean_abs_mechanical_power_w"),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--run", required=True, type=Path)
    parser.add_argument("--checkpoint", required=True, type=Path)
    parser.add_argument("--old-onnx", required=True, type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--smoke", action="store_true")
    args = parser.parse_args()
    run_dir = args.run.resolve()
    checkpoint = args.checkpoint.resolve()
    old_onnx = args.old_onnx.resolve()
    cfg = json.loads((run_dir / "config.json").read_text())
    scenarios = [dict(s, seconds=2) for s in SCENARIOS[:2]] if args.smoke else SCENARIOS

    def asset_dir(key):
        value = Path(cfg[key])
        return str(value if value.is_absolute() else ROOT / value)

    sim = Sim(len(scenarios), cfg.get("nconmax", 64), cfg.get("njmax", 640), asset_dir("walk_dir"), asset_dir("floor_dir"),
              False, 123, 0.0, 0.0, False, nccdmax=cfg.get("nccdmax", 0))
    initial = fixed_initial_state(sim, scenarios)
    pi, norm, ode = load(checkpoint, "avg")
    session = ort.InferenceSession(str(old_onnx), providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    step_jit = jax.jit(sim.step)

    @jax.jit
    def new_action(obs, previous):
        out = nets.pi_apply(pi, jnp.clip(nets.rn_apply(norm, obs), -10, 10))
        return nets.ode_step(out, previous, *ode) if ode is not None else out

    @jax.jit
    def old_frame(qpos, qvel, command, previous):
        S = unflatten(qpos, qvel)
        _, rotations, _, angular = sim.kin.forward_vel(*S)
        torso_angular = mv3(tr3(rotations[:, 0]), angular[:, 0]) * .2
        gravity = -S[1][:, 2, :]
        return jnp.concatenate((torso_angular, gravity, command, S[4] - OLD_DEFAULT, S[5] * .05, previous), -1)

    @jax.jit
    def clean_next_observation(previous_obs, state, done):
        S = unflatten(state.data.qpos, state.data.qvel)
        frame = env.obs_frame(S, state.a_last, state.c_obs, None)
        return env.push_frame(previous_obs, frame, done)

    def execute(kind):
        state = initial
        history = None
        previous_old_action = np.zeros((len(scenarios), env.J), np.float32)
        record = {key: [] for key in ("qpos", "qvel", "target", "terminated", "truncated", "diverged")}
        ticks = max(round(s["seconds"] / DT) for s in scenarios)
        for _ in range(ticks):
            previous_obs = state.obs
            if kind == "old":
                frame = np.asarray(jax.device_get(old_frame(state.data.qpos, state.data.qvel, state.c_obs, previous_old_action)), np.float32)
                history = np.tile(frame[:, None, :], (1, 5, 1)) if history is None else np.concatenate((history[:, 1:], frame[:, None]), axis=1)
                widths = [3, 3, 3, env.J, env.J, env.J]
                offsets = np.cumsum([0] + widths)
                obs = np.concatenate([history[:, :, offsets[i]:offsets[i + 1]].reshape(len(scenarios), -1) for i in range(6)], axis=1)
                raw = session.run(None, {input_name: obs})[0].astype(np.float32)
                if raw.shape != (len(scenarios), env.J) or not np.isfinite(raw).all():
                    raise RuntimeError(f"invalid old-policy output {raw.shape}")
                previous_old_action = raw
                absolute_target = OLD_DEFAULT + OLD_SCALE * raw
                action = jnp.asarray((absolute_target - env.DEFAULT_Q) / env.ACTION_SCALE)
            else:
                action = new_action(state.obs, state.a_ode)
            next_state, transition = step_jit(state, action)
            done = transition.terminated | transition.truncated
            next_state = next_state._replace(obs=clean_next_observation(previous_obs, next_state, done))
            values = jax.device_get((transition.qpos1, transition.qvel1, transition.target, transition.terminated,
                                     transition.truncated, transition.diverged))
            for key, value in zip(record, values):
                record[key].append(np.asarray(value))
            state = next_state
        record = {key: np.stack(value) for key, value in record.items()}
        results = summarize(scenarios, record)
        for result in results:
            print(f"{kind:3} {result['name']:20} {'OK' if result['completed'] else 'FALL':4} "
                  f"t={result['survival_seconds']:.2f}s xy={result['mean_xy_error_m_s']} "
                  f"yaw={result['mean_yaw_abs_error_rad_s']} tilt={result['mean_tilt_deg']} "
                  f"torque={result['torque_rms_nm']}", flush=True)
        return results

    old_results = execute("old")
    new_results = execute("new")
    report = {
        "schema_version": 1,
        "protocol": {
            "engine": "identical roborigo-rl-jax MJX/Warp physics for both policies",
            "policy_dt_seconds": DT, "physics_steps_per_policy": env.DECIMATION,
            "physics_timestep_seconds": env.SIM_DT, "warmup_seconds": WARMUP_SECONDS,
            "fall_tilt_deg": 60, "fall_height_m": FALL_HEIGHT, "foot_friction": .9,
            "domain_randomization": False, "observation_noise": False, "push": False,
            "initial_state": "identical DEFAULT_Q / DEFAULT_HEIGHT / zero velocity for both",
            "old_policy": "5x72 term-major observations; torso angular velocity×0.2; dq×0.05; direct absolute targets mapped into Sim targets",
            "new_policy": "normalized clipped 4x72 observations; ODE action integrator; avg/EMA weights",
            "aggregation": "completed scenarios only for tracking/stability/torque means; survival includes all scenarios",
        },
        "models": {
            "old": {"name": "Roborigo AMP (roborigo-web)", "path": str(old_onnx), "sha256": sha256(old_onnx),
                    "command_ranges": {"vx": [-1.5, 1.5], "vy": [-.6, .6], "yaw": [-1.5, 1.5]}},
            "new": {"name": "RL-JAX 0259 / iter 91200 / avg", "path": str(checkpoint), "sha256": sha256(checkpoint),
                    "command_ranges": {"vx": [-.8, .8], "vy": [-.6, .6], "yaw": [-.8, .8]}},
        },
        "old": {"aggregate": {scope: aggregate(old_results, scope) for scope in ("common", "extended")}, "scenarios": old_results},
        "new": {"aggregate": {scope: aggregate(new_results, scope) for scope in ("common", "extended")}, "scenarios": new_results},
    }
    output = args.out or (run_dir / ("compare-origo-amp-same-physics-smoke.json" if args.smoke else "compare-origo-amp-same-physics.json"))
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({"output": str(output), "old": report["old"]["aggregate"], "new": report["new"]["aggregate"]}, indent=2), flush=True)


if __name__ == "__main__":
    main()
