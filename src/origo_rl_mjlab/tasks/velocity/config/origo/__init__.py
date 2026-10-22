"""Origo velocity-tracking task registrations."""

from mjlab.tasks.registry import register_mjlab_task
from origo_rl_mjlab.tasks.velocity.rl import VelocityOnPolicyRunner

from .env_cfgs import origo_flat_velocity_env_cfg
from .rl_cfg import origo_velocity_ppo_runner_cfg

register_mjlab_task(
  task_id="Origo-Flat",
  env_cfg=origo_flat_velocity_env_cfg(),
  play_env_cfg=origo_flat_velocity_env_cfg(play=True),
  rl_cfg=origo_velocity_ppo_runner_cfg(),
  runner_cls=VelocityOnPolicyRunner,
)

# 旧观测契约：不含 base_ang_vel / base_lin_vel，用于回放 IMU 资产接入前的检查点。
register_mjlab_task(
  task_id="Origo-Flat-No-IMU",
  env_cfg=origo_flat_velocity_env_cfg(use_imu=False),
  play_env_cfg=origo_flat_velocity_env_cfg(play=True, use_imu=False),
  rl_cfg=origo_velocity_ppo_runner_cfg(),
  runner_cls=VelocityOnPolicyRunner,
)
