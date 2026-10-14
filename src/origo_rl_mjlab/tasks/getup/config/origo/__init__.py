"""Origo get-up task registration (single task)."""
from mjlab.tasks.registry import register_mjlab_task
from .env_cfgs import origo_getup_env_cfg
from .rl_cfg import origo_getup_ppo_runner_cfg

register_mjlab_task(
  task_id="Origo-GetUp",
  env_cfg=origo_getup_env_cfg(),
  play_env_cfg=origo_getup_env_cfg(play=True),
  rl_cfg=origo_getup_ppo_runner_cfg(),
)
