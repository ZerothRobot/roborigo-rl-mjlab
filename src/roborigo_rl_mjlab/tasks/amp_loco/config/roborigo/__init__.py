"""Roborigo AMP task registration."""

from mjlab.tasks.registry import register_mjlab_task

from roborigo_rl_mjlab.tasks.amp_loco.rl import AMPOnPolicyRunner

from .env_cfgs import roborigo_amp_flat_env_cfg, roborigo_amp_recovery_env_cfg
from .rl_cfg import roborigo_amp_ppo_runner_cfg, roborigo_amp_recovery_ppo_runner_cfg


register_mjlab_task(
  task_id="Roborigo-AMP-Flat",
  env_cfg=roborigo_amp_flat_env_cfg(),
  play_env_cfg=roborigo_amp_flat_env_cfg(play=True),
  rl_cfg=roborigo_amp_ppo_runner_cfg(),
  runner_cls=AMPOnPolicyRunner,
)

register_mjlab_task(
  task_id="Roborigo-AMP-Flat-Recovery",
  env_cfg=roborigo_amp_recovery_env_cfg(),
  play_env_cfg=roborigo_amp_recovery_env_cfg(play=True),
  rl_cfg=roborigo_amp_recovery_ppo_runner_cfg(),
  runner_cls=AMPOnPolicyRunner,
)
