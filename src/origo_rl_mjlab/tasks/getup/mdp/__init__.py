"""起身任务的 MDP 项（合并后的单一 get-up 任务）。

* 复位事件：四类躺姿随机化（原 ``getup``）
* 观测：躯干高度 + 根高度 + 脚/非脚接触信号
* 奖励：判据类（原 ``getup``）+ 引导类（原 ``getup_progress``）
"""

from .events import reset_to_fallen_pose
from .observations import (
  foot_contact_signal,
  nonfoot_contact_signal,
  root_height,
  torso_height,
)
from .rewards import (
  GetUpHeightProgress,
  guide_foot_support,
  guide_height,
  guide_nonfoot_clearance,
  guide_stability,
  guide_uprightness,
  motion_penalty,
  normalized_actuator_effort,
  stable_stand,
  stand_pose_quality,
  stand_pose_readiness,
  stand_pose_settling,
  uprightness,
)

__all__ = [
  # events
  "reset_to_fallen_pose",
  # observations
  "torso_height",
  "root_height",
  "foot_contact_signal",
  "nonfoot_contact_signal",
  # rewards
  "GetUpHeightProgress",
  "uprightness",
  "stable_stand",
  "motion_penalty",
  "guide_height",
  "guide_uprightness",
  "guide_foot_support",
  "guide_nonfoot_clearance",
  "guide_stability",
  "stand_pose_readiness",
  "stand_pose_quality",
  "stand_pose_settling",
  "normalized_actuator_effort",
]
