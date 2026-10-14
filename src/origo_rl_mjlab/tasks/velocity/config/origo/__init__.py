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
