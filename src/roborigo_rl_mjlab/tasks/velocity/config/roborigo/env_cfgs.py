"""RoboRigo flat-ground velocity-tracking environment configuration."""

from __future__ import annotations

import math

from mjlab.envs import ManagerBasedRlEnvCfg
from mjlab.envs.mdp.actions import JointPositionActionCfg
from mjlab.managers.observation_manager import ObservationGroupCfg
from mjlab.managers.reward_manager import RewardTermCfg
from mjlab.managers.scene_entity_config import SceneEntityCfg
from mjlab.sensor import ContactMatch, ContactSensorCfg
from mjlab.tasks.velocity import mdp
from roborigo_rl_mjlab.tasks.velocity.mdp.velocity_command import UniformVelocityCommandCfg

from roborigo_rl_mjlab.assets.robots.roborigo.roborigo_constants import ROBORIGO_ACTION_SCALE, get_roborigo_robot_cfg
from roborigo_rl_mjlab.tasks.velocity.velocity_env_cfg import make_velocity_env_cfg


def roborigo_flat_velocity_env_cfg(play: bool = False, use_imu: bool = True) -> ManagerBasedRlEnvCfg:
  """Create a simple flat-ground velocity task for the RoboRigo nqj13 robot.

  ``use_imu=True`` uses ``robot/imu_ang_vel`` for the actor and
  ``robot/imu_lin_vel`` for the critic.  ``use_imu=False`` reproduces the old
  observation set without either base velocity term, for playing checkpoints
  trained before the IMU asset was added.
  """
  cfg = make_velocity_env_cfg()
  # The full-body RoboRigo mesh has more simultaneous contacts than the generic
  # velocity defaults; leave enough room for MuJoCo-Warp's contact buffer.
  cfg.sim.nconmax = 128
  cfg.sim.njmax = 512

  cfg.scene.entities = {"robot": get_roborigo_robot_cfg()}
  cfg.scene.terrain.terrain_type = "plane"
  cfg.scene.terrain.terrain_generator = None
  cfg.scene.sensors = ()

  for group_name in ("actor", "critic"):
    terms = cfg.observations[group_name].terms
    removed = ["height_scan", "foot_height", "foot_air_time", "foot_contact", "foot_contact_forces"]
    if use_imu:
      # Actor uses the gyro only; the critic may additionally use the
      # velocimeter as a privileged linear-velocity signal.
      if group_name == "actor":
        removed.append("base_lin_vel")
    else:
      removed.extend(["base_ang_vel", "base_lin_vel"])
    for term_name in removed:
      terms.pop(term_name, None)
    cfg.observations[group_name] = ObservationGroupCfg(
      terms=terms,
      concatenate_terms=True,
      enable_corruption=(group_name == "actor"),
    )

  action = cfg.actions["joint_pos"]
  assert isinstance(action, JointPositionActionCfg)
  action.scale = ROBORIGO_ACTION_SCALE

  twist = cfg.commands["twist"]
  assert isinstance(twist, UniformVelocityCommandCfg)
  # Full omnidirectional command space, scaled for RoboRigo's smaller body.
  twist.heading_command = False
  twist.ranges.heading = None
  twist.rel_standing_envs = 0.10
  twist.ranges.lin_vel_x = (-0.5, 0.5)
  twist.ranges.lin_vel_y = (-0.3, 0.3)
  twist.ranges.ang_vel_z = (-0.8, 0.8)
  twist.command_deadband = 0.03
  twist.low_speed_prob = 0.50
  twist.low_speed_scale = 0.35
  twist.viz.z_offset = 0.65

  # Use ankle bodies for ground contacts; there are no named foot sites.
  feet_ground_cfg = ContactSensorCfg(
    name="feet_ground_contact",
    primary=ContactMatch(
      mode="subtree",
      pattern=r"^(left_ankle_roll_link|right_ankle_roll_link)$",
      entity="robot",
    ),
    secondary=ContactMatch(mode="body", pattern="terrain"),
    fields=("found", "force"),
    reduce="netforce",
    num_slots=1,
    track_air_time=True,
  )
  self_collision_cfg = ContactSensorCfg(
    name="self_collision",
    primary=ContactMatch(mode="subtree", pattern="torso_link", entity="robot"),
    secondary=ContactMatch(mode="subtree", pattern="torso_link", entity="robot"),
    fields=("found", "force"),
    reduce="none",
    num_slots=1,
    history_length=4,
  )
  cfg.scene.sensors = (feet_ground_cfg, self_collision_cfg)

  # Terms requiring foot sites or built-in root_angmom sensors are not usable
  # with this MJCF; retain the core walking objectives.
  for reward_name in ("foot_gait", "foot_clearance", "foot_slip", "soft_landing", "angular_momentum"):
    cfg.rewards.pop(reward_name, None)
  cfg.rewards["body_orientation_l2"].params["asset_cfg"].body_names = ("torso_link",)
  cfg.rewards["body_ang_vel"].params["asset_cfg"].body_names = ("torso_link",)
  cfg.rewards["self_collisions"] = RewardTermCfg(
    func=mdp.self_collision_cost,
    weight=-1.0,
    params={"sensor_name": self_collision_cfg.name, "force_threshold": 10.0},
  )
  cfg.events["base_com"].params["asset_cfg"].body_names = ("torso_link",)
  cfg.events["foot_friction"].params["asset_cfg"].geom_names = r"^(left|right)_ankle_roll_link_collision_.*$"

  cfg.rewards["pose"].params["std_standing"] = {".*": 0.05}
  cfg.rewards["pose"].params["std_walking"] = {
    r".*thigh_pitch.*": 0.45,
    r".*thigh_roll.*": 0.15,
    r".*thigh_yaw.*": 0.15,
    r".*knee.*": 0.45,
    r".*ankle_pitch.*": 0.20,
    r".*ankle_roll.*": 0.12,
    r"torso_joint": 0.10,
    r".*arm_.*": 0.15,
    r".*elbow.*": 0.15,
  }
  cfg.rewards["pose"].params["std_running"] = cfg.rewards["pose"].params["std_walking"]
  cfg.rewards["track_linear_velocity"].weight = 1.5
  cfg.rewards["track_linear_velocity"].params["std"] = 0.20
  cfg.rewards["track_angular_velocity"].weight = 1.25
  cfg.rewards["track_angular_velocity"].params["std"] = 0.25
  cfg.rewards["pose"].params["walking_threshold"] = 0.03
  cfg.rewards["stand_still"].params["command_threshold"] = 0.03

  cfg.curriculum.pop("terrain_levels", None)
  cfg.curriculum.pop("command_vel", None)
  if play:
    cfg.episode_length_s = int(1e9)
    cfg.observations["actor"].enable_corruption = False
    cfg.events.pop("push_robot", None)
    cfg.curriculum = {}
  return cfg
