"""Origo motion-tracking task registrations."""

from mjlab.tasks.registry import register_mjlab_task
from origo_rl_mjlab.tasks.tracking.rl import MotionTrackingOnPolicyRunner

from .env_cfgs import origo_flat_tracking_env_cfg
from .rl_cfg import origo_tracking_ppo_runner_cfg

register_mjlab_task(
  task_id="Origo-Tracking",
  env_cfg=origo_flat_tracking_env_cfg(),
  play_env_cfg=origo_flat_tracking_env_cfg(play=True),
  rl_cfg=origo_tracking_ppo_runner_cfg(),
  runner_cls=MotionTrackingOnPolicyRunner,
)

register_mjlab_task(
  task_id="Origo-Tracking-No-State-Estimation",
  env_cfg=origo_flat_tracking_env_cfg(has_state_estimation=False),
  play_env_cfg=origo_flat_tracking_env_cfg(has_state_estimation=False, play=True),
  rl_cfg=origo_tracking_ppo_runner_cfg(),
  runner_cls=MotionTrackingOnPolicyRunner,
)
