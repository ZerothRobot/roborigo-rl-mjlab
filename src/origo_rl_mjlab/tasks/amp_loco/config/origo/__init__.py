"""Origo AMP task registration."""

from mjlab.tasks.registry import register_mjlab_task

from origo_rl_mjlab.tasks.amp_loco.rl import AMPOnPolicyRunner

from .env_cfgs import origo_amp_flat_env_cfg, origo_amp_recovery_env_cfg
from .rl_cfg import origo_amp_ppo_runner_cfg, origo_amp_recovery_ppo_runner_cfg


register_mjlab_task(
  task_id="Origo-AMP-Flat",
  env_cfg=origo_amp_flat_env_cfg(),
  play_env_cfg=origo_amp_flat_env_cfg(play=True),
  rl_cfg=origo_amp_ppo_runner_cfg(),
  runner_cls=AMPOnPolicyRunner,
)

register_mjlab_task(
  task_id="Origo-AMP-Flat-Recovery",
  env_cfg=origo_amp_recovery_env_cfg(),
  play_env_cfg=origo_amp_recovery_env_cfg(play=True),
  rl_cfg=origo_amp_recovery_ppo_runner_cfg(),
  runner_cls=AMPOnPolicyRunner,
)
