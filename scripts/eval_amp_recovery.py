"""Evaluate an RoboRigo AMP checkpoint on recovery and velocity tracking.

Recovery mode resets every env from a fallen/get-up frame and measures whether
the policy reaches a supported stand within the 500-step (10 s) delay window.
Tracking mode resets from walk frames and measures command tracking error.

Usage:
    python scripts/eval_amp_recovery.py \
        --checkpoint-file logs/rsl_rl/roborigo_amp_recovery/<run>/model_500.pt \
        --mode recovery --num-envs 64 --max-steps 500
"""

from __future__ import annotations

import inspect
import json
from dataclasses import asdict, dataclass
from pathlib import Path

import torch
import tyro

from mjlab.envs import ManagerBasedRlEnv
from mjlab.rl import MjlabOnPolicyRunner, RslRlVecEnvWrapper
from mjlab.tasks.registry import load_env_cfg, load_rl_cfg, load_runner_cls

import roborigo_rl_mjlab.tasks  # noqa: F401  (registers RoboRigo tasks)


@dataclass(frozen=True)
class EvalConfig:
    checkpoint_file: Path
    task: str = "RoboRigo-AMP-Flat-Recovery"
    mode: str = "recovery"  # recovery | tracking
    num_envs: int = 64
    max_steps: int = 500
    hold_steps: int = 25
    output: Path | None = None
    gpu_id: int = 0


def load_runner(runner_cls, env, agent_cfg, checkpoint: Path, device: str):
    runner = runner_cls(env, asdict(agent_cfg), str(checkpoint.parent), device)
    load_params = inspect.signature(runner.load).parameters
    if "load_cfg" in load_params:
        runner.load(
            str(checkpoint), load_cfg={"actor": True}, strict=True, map_location=device
        )
    else:
        runner.load(str(checkpoint), load_optimizer=False)
    return runner


def main() -> int:
    cfg = tyro.cli(EvalConfig)
    device = f"cuda:{cfg.gpu_id}" if torch.cuda.is_available() else "cpu"
    checkpoint = cfg.checkpoint_file.expanduser().resolve()
    if not checkpoint.is_file():
        raise FileNotFoundError(checkpoint)

    env_cfg = load_env_cfg(cfg.task, play=True)
    agent_cfg = load_rl_cfg(cfg.task)
    env_cfg.scene.num_envs = int(cfg.num_envs)
    env_cfg.episode_length_s = int(1e9)
    env_cfg.observations["actor"].enable_corruption = False
    env_cfg.curriculum = {}
    # Keep only motion-driven resets; play cfg already dropped domain randomization.
    if "init_motion_loader" not in env_cfg.events:
        raise ValueError(f"{cfg.task} is not a motion-reset AMP task")
    if cfg.mode == "recovery":
        env_cfg.events["init_motion_loader"].params["delay_reset_env_ratio"] = 1.0
        env_cfg.events["init_motion_loader"].params["delay_warmup_env_steps"] = 0
    elif cfg.mode == "tracking":
        env_cfg.events["init_motion_loader"].params["delay_reset_env_ratio"] = 0.0
        env_cfg.events["init_motion_loader"].params["delay_warmup_env_steps"] = 0
        env_cfg.events["init_motion_loader"].params["max_delay_steps"] = 0
    else:
        raise ValueError(f"Unknown mode: {cfg.mode}")

    env = ManagerBasedRlEnv(cfg=env_cfg, device=device)
    wrapped = RslRlVecEnvWrapper(env, clip_actions=agent_cfg.clip_actions)
    runner_cls = load_runner_cls(cfg.task) or MjlabOnPolicyRunner
    runner = load_runner(runner_cls, wrapped, agent_cfg, checkpoint, device)
    policy = runner.get_inference_policy(device=device)

    obs, _ = wrapped.reset()
    tm = wrapped.unwrapped.termination_manager
    robot = wrapped.unwrapped.scene["robot"]
    cmd_term = wrapped.unwrapped.command_manager.get_term("twist") if cfg.mode == "tracking" else None

    first_success = torch.zeros(cfg.num_envs, dtype=torch.bool, device=device)
    first_success_step = torch.full((cfg.num_envs,), -1, dtype=torch.long, device=device)
    reset_heights = []
    tracking_xy = []
    tracking_yaw = []
    active_steps = 0

    with torch.no_grad():
        for step in range(cfg.max_steps):
            actions = policy(obs)
            obs, _reward, _dones, _extras = wrapped.step(actions)
            active_steps += 1

            if cfg.mode == "recovery":
                just = getattr(tm, "_just_recovered", None)
                if just is not None:
                    newly = just & ~first_success
                    first_success |= just
                    first_success_step[newly] = step
                if step == 0:
                    reset_heights.append(
                        robot.data.root_link_pos_w[:, 2].detach().cpu().clone()
                    )
            else:
                command = cmd_term.vel_command_b
                lin_err = torch.linalg.vector_norm(
                    command[:, :2] - robot.data.root_link_lin_vel_b[:, :2], dim=-1
                )
                yaw_err = torch.abs(
                    command[:, 2] - robot.data.root_link_ang_vel_b[:, 2]
                )
                moving = ~cmd_term.is_standing_env
                tracking_xy.append(lin_err[moving].detach().cpu())
                tracking_yaw.append(yaw_err[moving].detach().cpu())

    result = {
        "task": cfg.task,
        "checkpoint": str(checkpoint),
        "mode": cfg.mode,
        "num_envs": cfg.num_envs,
        "steps": cfg.max_steps,
        "hold_steps": cfg.hold_steps,
    }
    if cfg.mode == "recovery":
        successes = int(first_success.sum().item())
        success_steps = first_success_step[first_success].float()
        heights = torch.cat(reset_heights) if reset_heights else torch.empty(0)
        result.update(
            {
                "successes": successes,
                "success_rate": successes / max(cfg.num_envs, 1),
                "mean_success_step": float(success_steps.mean()) if successes else None,
                "mean_reset_root_z": float(heights.mean()) if heights.numel() else None,
            }
        )
    else:
        if tracking_xy:
            xy = torch.cat(tracking_xy)
            yaw = torch.cat(tracking_yaw)
            result.update(
                {
                    "moving_steps": int(xy.numel()),
                    "error_vel_xy_mean": float(xy.mean()),
                    "error_vel_xy_p95": float(torch.quantile(xy, 0.95)),
                    "error_vel_yaw_mean": float(yaw.mean()),
                    "error_vel_yaw_p95": float(torch.quantile(yaw, 0.95)),
                }
            )
        else:
            result.update({"moving_steps": 0})

    print(json.dumps(result, indent=2, ensure_ascii=False))
    if cfg.output is not None:
        cfg.output.parent.mkdir(parents=True, exist_ok=True)
        cfg.output.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    wrapped.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
