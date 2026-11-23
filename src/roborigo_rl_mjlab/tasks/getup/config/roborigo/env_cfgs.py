"""RoboRigo no-AMP get-up environment —— 单一 get-up 任务。

配方取自原 ``RoboRigo-GetUp-PPO-Progress``（产出 SOTA 检查点的那一支）：复用平地速度
任务的机器人/物理/启动域随机化，把复位改成随机躺倒姿，奖励改为
「势差抬升 + 平滑引导 + 严格成功判据」。

原仓库的 ``getup`` 基线任务与 ``getup_progress`` 变体的差异只在奖励/观测，
现已合并为本文件中的两个函数：``_getup_base_env_cfg`` 负责公共基座（物理、接触
传感器、观测、随机躺倒复位、终止、课程），``roborigo_getup_env_cfg`` 在其上施加
progress 配方并作为唯一对外入口。
"""
from __future__ import annotations

from mjlab.envs import ManagerBasedRlEnvCfg
from mjlab.managers.event_manager import EventTermCfg
from mjlab.managers.observation_manager import ObservationGroupCfg, ObservationTermCfg
from mjlab.managers.reward_manager import RewardTermCfg
from mjlab.managers.scene_entity_config import SceneEntityCfg
from mjlab.managers.termination_manager import TerminationTermCfg
from mjlab.sensor import ContactMatch, ContactSensorCfg
from mjlab.tasks.velocity import mdp as velocity_mdp
from roborigo_rl_mjlab.tasks.getup import mdp
from roborigo_rl_mjlab.tasks.velocity.config.roborigo.env_cfgs import roborigo_flat_velocity_env_cfg


def _getup_base_env_cfg(play: bool = False) -> ManagerBasedRlEnvCfg:
  """起身任务的公共基座：无指令、无参考动作、无 AMP 组件。

  注意：``cfg.rewards`` 在本函数里只是"占位 + 提供两个可复用的项"
  （``action_rate`` / ``is_terminated``）；``roborigo_getup_env_cfg`` 会整体替换它。
  """
  cfg = roborigo_flat_velocity_env_cfg(play=play)
  cfg.scene.num_envs = 1 if play else cfg.scene.num_envs
  cfg.episode_length_s = 12.0
  nonfoot_contact = ContactSensorCfg(
    name="getup_nonfoot_contact",
    primary=ContactMatch(
      mode="body",
      pattern=r"^(?!(?:left|right)_ankle_roll_link$).*",
      entity="robot",
    ),
    secondary=ContactMatch(mode="body", pattern="terrain"),
    fields=("found", "force"),
    reduce="netforce",
    num_slots=1,
  )
  cfg.scene.sensors = tuple(cfg.scene.sensors) + (nonfoot_contact,)
  cfg.commands.clear()

  # Get-up-specific observation: gravity/orientation, proprioception, and torso
  # height. Actor noise remains during training; critic is privileged/noiseless.
  for group_name in ("actor", "critic"):
    terms = cfg.observations[group_name].terms
    terms.pop("command", None)
    terms.pop("phase", None)
    terms["torso_height"] = ObservationTermCfg(func=mdp.torso_height)
    cfg.observations[group_name] = ObservationGroupCfg(
      terms=terms, concatenate_terms=True,
      enable_corruption=(group_name == "actor" and not play), history_length=1,
    )

  # Replace only reset events: randomized fallen configurations are the task's
  # initial condition. Keep startup domain-randomization events unchanged.
  cfg.events.pop("reset_base", None)
  cfg.events.pop("reset_robot_joints", None)
  cfg.events.pop("push_robot", None)
  cfg.events["reset_fallen"] = EventTermCfg(
    func=mdp.reset_to_fallen_pose, mode="reset",
    params={"asset_cfg": SceneEntityCfg("robot", joint_names=(".*",))},
  )

  cfg.rewards = {
    "uprightness": RewardTermCfg(func=mdp.uprightness, weight=2.0),
    "stable_stand": RewardTermCfg(func=mdp.stable_stand, weight=4.0, params={"feet_sensor": "feet_ground_contact", "nonfoot_sensor": "getup_nonfoot_contact"}),
    "joint_motion": RewardTermCfg(
      func=mdp.motion_penalty, weight=-0.002,
      params={"asset_cfg": SceneEntityCfg("robot")},
    ),
    "action_rate": RewardTermCfg(func=velocity_mdp.action_rate_l2, weight=-0.02),
    "is_terminated": RewardTermCfg(func=velocity_mdp.is_terminated, weight=-100.0),
  }
  cfg.terminations = {"time_out": TerminationTermCfg(
    func=velocity_mdp.time_out, time_out=True
  )}
  cfg.curriculum = {}
  return cfg


def roborigo_getup_env_cfg(play: bool = False) -> ManagerBasedRlEnvCfg:
  """RoboRigo 起身任务（唯一对外入口）：基座 + progress 的观测与奖励配方。"""
  cfg = _getup_base_env_cfg(play=play)

  for group_name in ("actor", "critic"):
    terms = cfg.observations[group_name].terms
    # The old policy observed torso height, while success/reward use root height.
    terms["root_height"] = ObservationTermCfg(func=mdp.root_height)
    # Expose the support transition so the policy can distinguish kneeling from
    # ankle-supported standing instead of inferring it only from joint motion.
    terms["feet_contact"] = ObservationTermCfg(func=mdp.foot_contact_signal)
    terms["nonfoot_contact"] = ObservationTermCfg(func=mdp.nonfoot_contact_signal)
    cfg.observations[group_name] = ObservationGroupCfg(
      terms=terms,
      concatenate_terms=True,
      enable_corruption=(group_name == "actor" and not play),
      history_length=1,
    )

  cfg.rewards = {
    # Keep orientation useful, but make it insufficient to dominate the task.
    "uprightness": RewardTermCfg(func=mdp.uprightness, weight=0.5),
    # Potential difference gives directional lift guidance and cannot be earned
    # by holding a low seated/kneeling pose. Target aligns with the existing
    # strict evaluation height threshold.
    "getup_height_progress": RewardTermCfg(
      func=mdp.GetUpHeightProgress,
      weight=2.0,
      params={"min_z": 0.06, "target_z": 0.365},
    ),
    # Additive, independently logged guidance terms avoid the vanishing-gradient
    # failure of multiplying several nearly-zero gates in fallen poses.
    "guide_height": RewardTermCfg(func=mdp.guide_height, weight=1.2),
    "guide_uprightness": RewardTermCfg(func=mdp.guide_uprightness, weight=1.0),
    "guide_foot_support": RewardTermCfg(
      func=mdp.guide_foot_support, weight=0.8,
      params={"feet_sensor": "feet_ground_contact"},
    ),
    "guide_nonfoot_clearance": RewardTermCfg(
      func=mdp.guide_nonfoot_clearance, weight=0.6,
      params={"nonfoot_sensor": "getup_nonfoot_contact"},
    ),
    "guide_stability": RewardTermCfg(
      func=mdp.guide_stability, weight=0.4,
      params={"feet_sensor": "feet_ground_contact", "nonfoot_sensor": "getup_nonfoot_contact"},
    ),
    # Preserve an explicit, auditable exact-success signal and terminal bonus.
    "stable_stand": RewardTermCfg(
      func=mdp.stable_stand,
      weight=6.0,
      params={"feet_sensor": "feet_ground_contact", "nonfoot_sensor": "getup_nonfoot_contact"},
    ),
    # Only regularize toward the nominal home pose after the robot is close to
    # a genuine, ankle-supported stand; do not fight the recovery motion.
    "stand_pose": RewardTermCfg(
      func=mdp.stand_pose_quality,
      weight=3.5,
      params={
        "asset_cfg": SceneEntityCfg("robot", joint_names=(".*",), preserve_order=True),
        "feet_sensor": "feet_ground_contact",
        "nonfoot_sensor": "getup_nonfoot_contact",
        "pose_std": 0.55,
      },
    ),
    # Penalize measured actuator effort (25 Nm normalization), not joint speed.
    # A moderate rate penalty improves smoothness without suppressing the push-up.
    "actuator_effort": RewardTermCfg(
      func=mdp.normalized_actuator_effort, weight=-0.2,
      params={"effort_scale": 5.0},
    ),
    "stand_pose_settling": RewardTermCfg(
      func=mdp.stand_pose_settling, weight=0.6,
      params={
        "asset_cfg": SceneEntityCfg("robot", joint_names=(".*",), preserve_order=True),
        "feet_sensor": "feet_ground_contact",
        "nonfoot_sensor": "getup_nonfoot_contact",
        "velocity_scale": 2.0,
      },
    ),
    # Keep only a light joint-speed regularizer; actuator effort is explicit above.
    "joint_motion": RewardTermCfg(func=mdp.motion_penalty, weight=-0.0005),
    "action_rate": cfg.rewards["action_rate"],
    "is_terminated": cfg.rewards["is_terminated"],
  }
  return cfg
