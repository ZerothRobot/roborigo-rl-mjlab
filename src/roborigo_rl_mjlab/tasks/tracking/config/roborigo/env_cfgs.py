"""RoboRigo BeyondMimic walking task configuration."""

from __future__ import annotations

from mjlab.envs import ManagerBasedRlEnvCfg
from mjlab.envs.mdp.actions import JointPositionActionCfg
from mjlab.managers.observation_manager import ObservationGroupCfg
from mjlab.sensor import ContactMatch, ContactSensorCfg
from roborigo_rl_mjlab import SRC_PATH
from roborigo_rl_mjlab.assets.robots.roborigo.roborigo_constants import (
  ROBORIGO_ACTION_SCALE,
  ROBORIGO_JOINT_NAMES,
  get_roborigo_robot_cfg,
)
import roborigo_rl_mjlab.tasks.tracking.mdp as mdp
from roborigo_rl_mjlab.tasks.tracking.mdp import MotionCommandCfg
from roborigo_rl_mjlab.tasks.tracking.tracking_env_cfg import make_tracking_env_cfg


DEFAULT_MOTION = str(SRC_PATH / "assets/motions/roborigo/amp_runner/walk.npz")
ROBORIGO_BODY_NAMES = (
  "base_link",
  "left_thigh_roll_link", "left_knee_link", "left_ankle_roll_link",
  "right_thigh_roll_link", "right_knee_link", "right_ankle_roll_link",
  "torso_link",
  "left_arm_roll_link", "left_elbow_pitch_link",
  "right_arm_roll_link", "right_elbow_pitch_link",
)


def roborigo_flat_tracking_env_cfg(
  has_state_estimation: bool = True,
  play: bool = False,
  motion_file: str | None = None,
) -> ManagerBasedRlEnvCfg:
  cfg = make_tracking_env_cfg()
  # RoboRigo has more self-contact pairs than the generic tracking default.
  # Let MuJoCo-Warp size the contact buffer from the compiled model.
  cfg.sim.nconmax = 128
  cfg.sim.njmax = 512
  cfg.scene.entities = {"robot": get_roborigo_robot_cfg()}
  cfg.scene.sensors = (
    ContactSensorCfg(
      name="self_collision",
      primary=ContactMatch(mode="subtree", pattern="base_link", entity="robot"),
      secondary=ContactMatch(mode="subtree", pattern="base_link", entity="robot"),
      fields=("found", "force"),
      reduce="none",
      num_slots=1,
      history_length=4,
    ),
  )

  action = cfg.actions["joint_pos"]
  assert isinstance(action, JointPositionActionCfg)
  action.actuator_names = (".*",)
  action.scale = ROBORIGO_ACTION_SCALE

  motion = cfg.commands["motion"]
  assert isinstance(motion, MotionCommandCfg)
  motion.motion_file = motion_file or DEFAULT_MOTION
  motion.anchor_body_name = "torso_link"
  motion.body_names = ROBORIGO_BODY_NAMES
  # Show the retargeted reference-motion ghost during playback.
  motion.debug_vis = play

  cfg.events["base_com"].params["asset_cfg"].body_names = ("torso_link",)
  cfg.events["foot_friction"].params["asset_cfg"].geom_names = r"^(left|right)_ankle_roll_link_collision_.*$"
  cfg.terminations["ee_body_pos"].params["body_names"] = (
    "left_ankle_roll_link", "right_ankle_roll_link",
  )
  cfg.terminations["ee_body_pos"].params["threshold"] = 0.35
  # Track the complete anchor position.  The generic tracking termination is
  # intentionally z-only, but that lets the policy drift in x/y while keeping
  # a plausible local pose.  RoboRigo playback showed exactly that failure mode.
  cfg.terminations["anchor_pos"].func = mdp.bad_anchor_pos
  cfg.terminations["anchor_pos"].params["threshold"] = 0.75
  cfg.terminations["anchor_ori"].params["threshold"] = 0.90
  cfg.viewer.body_name = "torso_link"
  cfg.viewer.distance = 1.8
  cfg.viewer.elevation = -10.0

  # Match the RoboRigo BeyondMimic reward balance from Zeroth-Mini.
  cfg.rewards["motion_global_root_pos"].weight = 2.0
  cfg.rewards["motion_global_root_pos"].params["std"] = 0.50
  cfg.rewards["motion_global_root_ori"].weight = 1.0
  cfg.rewards["motion_global_root_ori"].params["std"] = 0.60
  cfg.rewards["motion_body_pos"].weight = 1.5
  cfg.rewards["motion_body_lin_vel"].weight = 0.8
  cfg.rewards["motion_body_ang_vel"].weight = 0.6
  cfg.rewards["motion_body_ang_vel"].params["std"] = 4.0
  cfg.rewards["motion_joint_vel"].weight = 0.8
  cfg.rewards["motion_joint_vel"].params["std"] = 3.0
  cfg.rewards["action_rate_l2"].weight = -2e-2

  if not has_state_estimation:
    # Deployable branch: drop the unmeasurable anchor position and base linear
    # velocity, keep the IMU gyro observation (robot/imu_ang_vel).
    terms = {k: v for k, v in cfg.observations["actor"].terms.items() if k not in ("motion_anchor_pos_b", "base_lin_vel")}
    cfg.observations["actor"] = ObservationGroupCfg(terms=terms, concatenate_terms=True, enable_corruption=True)
  else:
    # Full-state branch: keep the anchor pose, drop the base velocity terms.
    actor_terms = {k: v for k, v in cfg.observations["actor"].terms.items() if k not in ("base_lin_vel", "base_ang_vel")}
    critic_terms = {k: v for k, v in cfg.observations["critic"].terms.items() if k not in ("base_lin_vel", "base_ang_vel")}
    cfg.observations["actor"] = ObservationGroupCfg(terms=actor_terms, concatenate_terms=True, enable_corruption=True)
    cfg.observations["critic"] = ObservationGroupCfg(terms=critic_terms, concatenate_terms=True, enable_corruption=False)
  if play:
    cfg.episode_length_s = int(1e9)
    cfg.observations["actor"].enable_corruption = False
    cfg.events.pop("push_robot", None)
    motion.pose_range = {}
    motion.velocity_range = {}
    motion.sampling_mode = "start"
  return cfg
