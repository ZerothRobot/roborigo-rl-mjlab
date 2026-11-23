"""RoboRigo motion-tracking task registrations."""

from mjlab.tasks.registry import register_mjlab_task
from roborigo_rl_mjlab.tasks.tracking.rl import MotionTrackingOnPolicyRunner

from .env_cfgs import roborigo_flat_tracking_env_cfg
from .rl_cfg import roborigo_tracking_ppo_runner_cfg

# 主任务采用可部署观测契约：保留 IMU 陀螺，去掉不可测的锚点位置与机身线速度。
register_mjlab_task(
  task_id="RoboRigo-Tracking",
  env_cfg=roborigo_flat_tracking_env_cfg(has_state_estimation=False),
  play_env_cfg=roborigo_flat_tracking_env_cfg(has_state_estimation=False, play=True),
  rl_cfg=roborigo_tracking_ppo_runner_cfg(),
  runner_cls=MotionTrackingOnPolicyRunner,
)

# 旧的全状态观测：保留锚点位置/姿态，去掉 base 线/角速度。
register_mjlab_task(
  task_id="RoboRigo-Tracking-Full-State",
  env_cfg=roborigo_flat_tracking_env_cfg(),
  play_env_cfg=roborigo_flat_tracking_env_cfg(play=True),
  rl_cfg=roborigo_tracking_ppo_runner_cfg(),
  runner_cls=MotionTrackingOnPolicyRunner,
)

# 兼容旧任务名，与主任务使用同一套可部署观测。
register_mjlab_task(
  task_id="RoboRigo-Tracking-No-State-Estimation",
  env_cfg=roborigo_flat_tracking_env_cfg(has_state_estimation=False),
  play_env_cfg=roborigo_flat_tracking_env_cfg(has_state_estimation=False, play=True),
  rl_cfg=roborigo_tracking_ppo_runner_cfg(),
  runner_cls=MotionTrackingOnPolicyRunner,
)
