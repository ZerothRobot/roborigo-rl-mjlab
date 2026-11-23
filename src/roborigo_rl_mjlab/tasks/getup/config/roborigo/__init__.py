"""RoboRigo get-up task registration (single task)."""
from mjlab.tasks.registry import register_mjlab_task
from .env_cfgs import roborigo_getup_env_cfg
from .rl_cfg import roborigo_getup_ppo_runner_cfg

register_mjlab_task(
  task_id="RoboRigo-GetUp",
  env_cfg=roborigo_getup_env_cfg(),
  play_env_cfg=roborigo_getup_env_cfg(play=True),
  rl_cfg=roborigo_getup_ppo_runner_cfg(),
)
