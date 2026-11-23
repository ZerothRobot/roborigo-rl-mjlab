from __future__ import annotations

from typing import TYPE_CHECKING

import torch

from mjlab.entity import Entity
from mjlab.managers.reward_manager import RewardTermCfg
from mjlab.managers.scene_entity_config import SceneEntityCfg
from mjlab.sensor import BuiltinSensor, ContactSensor
from mjlab.utils.lab_api.math import (
  quat_apply_inverse, 
  yaw_quat, 
  quat_apply
)
from mjlab.utils.lab_api.string import (
  resolve_matching_names_values,
)

from .command import (
  COMMAND_MODE_LATERAL,
  COMMAND_MODE_MIXED,
  COMMAND_MODE_TURNING,
)

if TYPE_CHECKING:
  from mjlab.envs import ManagerBasedRlEnv


_DEFAULT_ASSET_CFG = SceneEntityCfg("robot")


def _get_delay_env_mask(env: ManagerBasedRlEnv) -> torch.Tensor | None:
  """Get delaying env mask from DelayedTerminationManager if installed."""
  tm = env.termination_manager
  delay_env_mask = getattr(tm, "_delay_env_mask", None)
  engaged = getattr(tm, "recovery_engaged", None)
  if isinstance(delay_env_mask, torch.Tensor) and isinstance(engaged, torch.Tensor):
    return delay_env_mask & engaged
  return None


def _apply_delay_env_reward_scaling(
  env: ManagerBasedRlEnv,
  reward: torch.Tensor,
  mask_delay: bool,
  delay_env_rew_ratio: float,
) -> torch.Tensor:
  if not mask_delay:
    return reward

  delay_env_mask = _get_delay_env_mask(env)
  if delay_env_mask is None:
    return reward

  scaled_reward = reward * delay_env_rew_ratio
  return torch.where(delay_env_mask, scaled_reward, reward)


def _apply_delay_env_reward_mask_only(
  env: ManagerBasedRlEnv,
  reward: torch.Tensor,
  mask_delay: bool,
  delay_env_rew_ratio: float,
) -> torch.Tensor:
  if not mask_delay:
    return torch.zeros_like(reward)

  delay_env_mask = _get_delay_env_mask(env)
  if delay_env_mask is None:
    return torch.zeros_like(reward)

  scaled_reward = reward * delay_env_rew_ratio
  masked_reward = torch.where(delay_env_mask, scaled_reward, torch.zeros_like(reward))
  return masked_reward


def getup_progress(
  env: ManagerBasedRlEnv,
  asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
  min_z: float = 0.06,
  target_z: float = 0.365,
  discount: float = 0.99,
) -> torch.Tensor:
  """Discounted height progress, including low starts; camping cannot pay."""
  z = env.scene[asset_cfg.name].data.body_link_pos_w[:, 0, 2] - env.scene.env_origins[:, 2]
  tm = env.termination_manager
  if not hasattr(tm, "_height_before_step"):
    return torch.zeros_like(z)
  potential = lambda height: ((height - min_z) / (target_z - min_z)).clamp(0, 1)
  progress = (discount * potential(z) - potential(tm._height_before_step)) / env.step_dt
  active = (tm.recovery_engaged | tm._just_recovered) & tm._progress_valid
  return torch.where(active, progress, torch.zeros_like(z))


def getup_supported(env: ManagerBasedRlEnv) -> torch.Tensor:
  """Reward the supported hold that permits the transition to locomotion."""
  tm = env.termination_manager
  supported = getattr(tm, "_supported", None)
  engaged = getattr(tm, "recovery_engaged", None)
  if supported is None or engaged is None:
    return torch.zeros(env.num_envs, device=env.device)
  return (supported & (engaged | tm._just_recovered)).float()


def track_anchor_linear_velocity(
  env: ManagerBasedRlEnv,
  std: float,
  command_name: str,
  mask_delay: bool = False,
  delay_env_rew_ratio: float = 1.0,
  asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
  anchor_cfg: SceneEntityCfg = SceneEntityCfg("robot", body_names=()),
) -> torch.Tensor:
  """Reward for tracking the commanded anchor linear velocity.

  The commanded z velocity is assumed to be zero.
  """
  asset: Entity = env.scene[asset_cfg.name]
  command = env.command_manager.get_command(command_name)
  assert command is not None, f"Command '{command_name}' not found."

  command_xyz_b = torch.cat((command[:, :2], torch.zeros_like(command[:, :1])), dim=-1)
  command_xyz_w = quat_apply(
    yaw_quat(asset.data.body_link_quat_w[:, anchor_cfg.body_ids[0]]),
    command_xyz_b,
  )
  lin_vel_error = torch.sum(torch.square(command_xyz_w[:,:3] - asset.data.body_link_lin_vel_w[:, anchor_cfg.body_ids[0], :3]), dim=1)
  reward = torch.exp(-lin_vel_error / std**2)
  return _apply_delay_env_reward_scaling(env, reward, mask_delay, delay_env_rew_ratio)


def track_anchor_angular_velocity(
  env: ManagerBasedRlEnv,
  std: float,
  command_name: str,
  mask_delay: bool = False,
  delay_env_rew_ratio: float = 1.0,
  asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
  anchor_cfg: SceneEntityCfg = SceneEntityCfg("robot", body_names=()),
) -> torch.Tensor:
  """Reward heading error for heading-controlled envs, angular velocity for others.

  The commanded xy angular velocities are assumed to be zero.
  """
  asset: Entity = env.scene[asset_cfg.name]
  command = env.command_manager.get_command(command_name)
  assert command is not None, f"Command '{command_name}' not found."

  anchor_ang_vel_w = asset.data.body_link_ang_vel_w[:, anchor_cfg.body_ids[0]]
  anchor_ang_z_vel_w = anchor_ang_vel_w[:, 2]
  command_ang_vel_w = command[:, 2]
  ang_vel_z_error = torch.square(command_ang_vel_w - anchor_ang_z_vel_w)

  anchor_ang_vel_b =  quat_apply_inverse(
    asset.data.body_link_quat_w[:, anchor_cfg.body_ids[0]],
    anchor_ang_vel_w,
  )
  ang_vel_xy_error = torch.sum(torch.square(anchor_ang_vel_b[:, :2]), dim=-1)

  total_error = ang_vel_z_error + ang_vel_xy_error

  reward = torch.exp(-total_error / std**2)
  return _apply_delay_env_reward_scaling(env, reward, mask_delay, delay_env_rew_ratio)

def body_ang_vel_xy_l2(
  env: ManagerBasedRlEnv,
  std: float,
  mask_delay: bool = False,
  delay_env_rew_ratio: float = 1.0,
  body_cfg: SceneEntityCfg = SceneEntityCfg("robot", body_names=()),
) -> torch.Tensor:
  """Reward heading error for heading-controlled envs, angular velocity for others.

  The commanded xy angular velocities are assumed to be zero.
  """
  asset: Entity = env.scene[body_cfg.name]
  body_ang_vel_w = asset.data.body_link_ang_vel_w[:, body_cfg.body_ids[0]]
  body_ang_vel_b = quat_apply_inverse(
    asset.data.body_link_quat_w[:, body_cfg.body_ids[0]],
    body_ang_vel_w,
  )
  body_ang_vel_xy_b = body_ang_vel_b[:, :2]
  ang_vel_xy_error = torch.sum(torch.square(body_ang_vel_xy_b), dim=-1)

  reward = torch.exp(-ang_vel_xy_error / std**2)
  return _apply_delay_env_reward_scaling(env, reward, mask_delay, delay_env_rew_ratio)

def track_root_height(
  env: ManagerBasedRlEnv,
  std: float,
  mask_delay: bool = False,
  delay_env_rew_ratio: float = 1.0,
  asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
) -> torch.Tensor:
  """Reward for tracking the default root height.

  The delayed-recovery masking is discontinued (recovery training disabled):
  the plain exponential reward is returned unconditionally.
  """
  del mask_delay, delay_env_rew_ratio
  asset: Entity = env.scene[asset_cfg.name]

  desired_height = asset.data.default_root_state[:, 2]
  cur_root_height = asset.data.body_link_pos_w[:, 0, 2]
  height_error = torch.square(desired_height - cur_root_height)
  reward = torch.exp(-height_error / std**2)
  return reward

def feet_slip(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  command_name: str,
  command_threshold: float = 0.01,
  asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
) -> torch.Tensor:
  """Penalize foot sliding (xy velocity while in contact)."""
  asset: Entity = env.scene[asset_cfg.name]
  contact_sensor: ContactSensor = env.scene[sensor_name]
  command = env.command_manager.get_command(command_name)
  assert command is not None
  linear_norm = torch.norm(command[:, :2], dim=1)
  angular_norm = torch.abs(command[:, 2])
  total_command = linear_norm + angular_norm
  active = (total_command > command_threshold).float()
  assert contact_sensor.data.found is not None
  in_contact = (contact_sensor.data.found > 0).float()  # [B, N]
  foot_vel_xy = asset.data.site_lin_vel_w[:, asset_cfg.site_ids, :2]  # [B, N, 2]
  vel_xy_norm = torch.norm(foot_vel_xy, dim=-1)  # [B, N]
  vel_xy_norm_sq = torch.square(vel_xy_norm)  # [B, N]
  cost = torch.sum(vel_xy_norm_sq * in_contact, dim=1) * active
  num_in_contact = torch.sum(in_contact)
  mean_slip_vel = torch.sum(vel_xy_norm * in_contact) / torch.clamp(
    num_in_contact, min=1
  )
  env.extras["log"]["Metrics/slip_velocity_mean"] = mean_slip_vel
  return cost

def soft_landing(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  command_name: str | None = None,
  command_threshold: float = 0.05,
) -> torch.Tensor:
  """Penalize high impact forces at landing to encourage soft footfalls."""
  contact_sensor: ContactSensor = env.scene[sensor_name]
  sensor_data = contact_sensor.data
  assert sensor_data.force is not None
  forces = sensor_data.force  # [B, N, 3]
  force_magnitude = torch.norm(forces, dim=-1)  # [B, N]
  first_contact = contact_sensor.compute_first_contact(dt=env.step_dt)  # [B, N]
  landing_impact = force_magnitude * first_contact.float()  # [B, N]
  cost = torch.sum(landing_impact, dim=1)  # [B]
  num_landings = torch.sum(first_contact.float())
  mean_landing_force = torch.sum(landing_impact) / torch.clamp(num_landings, min=1)
  env.extras["log"]["Metrics/landing_force_mean"] = mean_landing_force
  if command_name is not None:
    command = env.command_manager.get_command(command_name)
    if command is not None:
      linear_norm = torch.norm(command[:, :2], dim=1)
      angular_norm = torch.abs(command[:, 2])
      total_command = linear_norm + angular_norm
      active = (total_command > command_threshold).float()
      cost = cost * active
  return cost

def self_collision_cost(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  force_threshold: float = 10.0,
) -> torch.Tensor:
  """Penalize self-collisions.

  When the sensor provides force history (from ``history_length > 0``),
  counts substeps where any contact force exceeds *force_threshold*.
  Falls back to the instantaneous ``found`` count otherwise.
  """
  sensor: ContactSensor = env.scene[sensor_name]
  data = sensor.data
  if data.force_history is not None:
    # force_history: [B, N, H, 3]
    force_mag = torch.norm(data.force_history, dim=-1)  # [B, N, H]
    hit = (force_mag > force_threshold).any(dim=1)  # [B, H]
    return hit.sum(dim=-1).float()  # [B]
  assert data.found is not None
  return data.found.squeeze(-1)


# ---------------------------------------------------------------------------
# Omnidirectional gait-shaping rewards ported from DroidUpE1_mjlab
# (src/tasks/amp/mdp/rewards.py). These pair with the mode-partitioned
# UniformVelocityCommand in ``mdp/command.py`` and consume its
# ``command_mode`` for stand/walk/turn-lateral gating.
# ---------------------------------------------------------------------------


def _command(env: ManagerBasedRlEnv, name: str) -> torch.Tensor:
  command = env.command_manager.get_command(name)
  assert command is not None
  return command


def moving_mask(
  env: ManagerBasedRlEnv, command_name: str = "twist", threshold: float = 0.1
) -> torch.Tensor:
  command = _command(env, command_name)
  return (
    torch.linalg.vector_norm(command[:, :2], dim=1) + torch.abs(command[:, 2])
  ) > threshold


def _walk_style_mask(
  env: ManagerBasedRlEnv,
  command_name: str,
  minimum_command: float,
  maximum_forward_speed: float,
  include_turning: bool,
) -> torch.Tensor:
  """Select moving walk-style commands without constraining the run gait."""
  command = _command(env, command_name)
  term = env.command_manager.get_term(command_name)
  command_mode = getattr(term, "command_mode", None)
  if command_mode is None:
    raise RuntimeError(
      "Walk-style foot rewards require UniformVelocityCommand.command_mode."
    )
  command_magnitude = torch.linalg.vector_norm(command[:, :2], dim=1) + torch.abs(
    command[:, 2]
  )
  walk = (command_mode == COMMAND_MODE_MIXED) & (
    command[:, 0] <= maximum_forward_speed
  )
  if include_turning:
    walk = walk | (command_mode == COMMAND_MODE_TURNING)
  return walk & (command_magnitude > minimum_command)


def vertical_velocity_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  return torch.square(asset.data.root_link_lin_vel_b[:, 2])


def base_angular_velocity_xy_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  return torch.sum(torch.square(asset.data.root_link_ang_vel_b[:, :2]), dim=1)


def energy_l2(env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg) -> torch.Tensor:
  """Electrical-power norm ``|actuator_force * joint_vel|`` over the subset.

  mjlab 1.2.0 exposes per-joint ``actuator_force`` instead of E1's
  ``qfrc_actuator``; both are generalized actuator forces in joint order.
  """
  asset: Entity = env.scene[asset_cfg.name]
  power = torch.abs(
    asset.data.actuator_force[:, asset_cfg.joint_ids]
    * asset.data.joint_vel[:, asset_cfg.joint_ids]
  )
  return torch.linalg.vector_norm(power, dim=1)


def torso_orientation_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  quat = asset.data.body_link_quat_w[:, asset_cfg.body_ids, :].squeeze(1)
  gravity_b = quat_apply_inverse(quat, asset.data.gravity_vec_w)
  return torch.sum(torch.square(gravity_b[:, :2]), dim=1)


def torso_ang_vel_xy_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  quat = asset.data.body_link_quat_w[:, asset_cfg.body_ids, :].squeeze(1)
  vel_w = asset.data.body_link_ang_vel_w[:, asset_cfg.body_ids, :].squeeze(1)
  return torch.sum(torch.square(quat_apply_inverse(quat, vel_w)[:, :2]), dim=1)


def torso_roll_l2(env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  quat = asset.data.body_link_quat_w[:, asset_cfg.body_ids, :].squeeze(1)
  gravity_b = quat_apply_inverse(quat, asset.data.gravity_vec_w)
  return torch.square(gravity_b[:, 1])


def torso_roll_ang_vel_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  quat = asset.data.body_link_quat_w[:, asset_cfg.body_ids, :].squeeze(1)
  vel_w = asset.data.body_link_ang_vel_w[:, asset_cfg.body_ids, :].squeeze(1)
  return torch.square(quat_apply_inverse(quat, vel_w)[:, 0])


def stand_torso_pitch_l2(
  env: ManagerBasedRlEnv,
  asset_cfg: SceneEntityCfg,
  command_name: str = "twist",
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  quat = asset.data.body_link_quat_w[:, asset_cfg.body_ids, :].squeeze(1)
  gravity_b = quat_apply_inverse(quat, asset.data.gravity_vec_w)
  return torch.square(gravity_b[:, 0]) * (~moving_mask(env, command_name)).float()


def zero_command_joint_l2(
  env: ManagerBasedRlEnv,
  asset_cfg: SceneEntityCfg,
  command_name: str = "twist",
  threshold: float = 0.05,
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  default = asset.data.default_joint_pos
  assert default is not None
  error = asset.data.joint_pos[:, asset_cfg.joint_ids] - default[:, asset_cfg.joint_ids]
  command = _command(env, command_name)
  magnitude = torch.linalg.vector_norm(command[:, :2], dim=1) + torch.abs(command[:, 2])
  return torch.sum(torch.square(error), dim=1) * (magnitude < threshold).float()


def _feet_positions_b(asset: Entity, feet_cfg: SceneEntityCfg) -> torch.Tensor:
  pos_w = asset.data.body_link_pos_w[:, feet_cfg.body_ids, :]
  relative = pos_w - asset.data.root_link_pos_w.unsqueeze(1)
  quat = asset.data.root_link_quat_w.unsqueeze(1).expand(-1, len(feet_cfg.body_ids), -1)
  return quat_apply_inverse(quat, relative)


def feet_crossing(
  env: ManagerBasedRlEnv,
  minimum_distance: float,
  feet_cfg: SceneEntityCfg,
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  feet = _feet_positions_b(asset, feet_cfg)
  signed_distance = feet[:, 0, 1] - feet[:, 1, 1]
  return torch.relu(minimum_distance - signed_distance)


def feet_spacing_non_lateral(
  env: ManagerBasedRlEnv,
  minimum_distance: float,
  maximum_distance: float,
  lateral_command_threshold: float,
  feet_cfg: SceneEntityCfg,
  command_name: str = "twist",
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  feet = _feet_positions_b(asset, feet_cfg)
  distance = feet[:, 0, 1] - feet[:, 1, 1]
  outside = torch.relu(minimum_distance - distance) + torch.relu(
    distance - maximum_distance
  )
  non_lateral = torch.abs(_command(env, command_name)[:, 1]) < lateral_command_threshold
  return outside * non_lateral.float()


def stand_feet_heading_l2(
  env: ManagerBasedRlEnv,
  feet_cfg: SceneEntityCfg,
  command_name: str = "twist",
  threshold: float = 0.05,
) -> torch.Tensor:
  """Keep both feet aligned with the pelvis while standing still."""
  asset: Entity = env.scene[feet_cfg.name]
  feet_quat_w = asset.data.body_link_quat_w[:, feet_cfg.body_ids, :]
  foot_forward_b = torch.zeros(
    (*feet_quat_w.shape[:-1], 3), device=env.device, dtype=feet_quat_w.dtype
  )
  foot_forward_b[..., 0] = 1.0
  foot_forward_w = quat_apply(feet_quat_w, foot_forward_b)
  pelvis_quat_w = asset.data.root_link_quat_w.unsqueeze(1).expand_as(feet_quat_w)
  foot_forward_pelvis = quat_apply_inverse(pelvis_quat_w, foot_forward_w)
  heading_error = torch.atan2(
    foot_forward_pelvis[..., 1], foot_forward_pelvis[..., 0]
  )
  command = _command(env, command_name)
  magnitude = torch.linalg.vector_norm(command[:, :2], dim=1) + torch.abs(command[:, 2])
  return torch.sum(torch.square(heading_error), dim=1) * (magnitude < threshold).float()


def feet_slide(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  feet_cfg: SceneEntityCfg,
  threshold: float = 1.0,
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.force_history is not None
  force = torch.linalg.vector_norm(sensor.data.force_history, dim=-1).amax(dim=2)
  contact = force > threshold
  speed = torch.linalg.vector_norm(
    asset.data.body_link_lin_vel_w[:, feet_cfg.body_ids, :2], dim=-1
  )
  return torch.sum(speed * contact.float(), dim=1)


def walk_swing_foot_clearance(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  feet_cfg: SceneEntityCfg,
  contact_height: float,
  target_clearance: float,
  minimum_air_time: float = 0.16,
  maximum_air_time: float = 0.36,
  minimum_support_time: float = 0.04,
  command_name: str = "twist",
  minimum_command: float = 0.1,
  maximum_forward_speed: float = 0.8,
  include_turning: bool = True,
) -> torch.Tensor:
  """Penalize supported swing feet that remain below the target clearance."""
  if target_clearance <= 0.0:
    raise ValueError("target_clearance must be positive.")
  if maximum_air_time <= minimum_air_time:
    raise ValueError("maximum_air_time must exceed minimum_air_time.")
  asset: Entity = env.scene[feet_cfg.name]
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.current_air_time is not None
  assert sensor.data.current_contact_time is not None
  foot_height = asset.data.body_link_pos_w[:, feet_cfg.body_ids, 2]
  clearance = foot_height - contact_height
  clearance_deficit = torch.relu(target_clearance - clearance) / target_clearance
  clearance_deficit = torch.clamp(clearance_deficit, max=1.0)
  swing = (sensor.data.current_air_time > minimum_air_time) & (
    sensor.data.current_air_time < maximum_air_time
  )
  support = torch.flip(sensor.data.current_contact_time, dims=(1,))
  supported_swing = swing & (support > minimum_support_time)
  gait_mask = _walk_style_mask(
    env,
    command_name,
    minimum_command,
    maximum_forward_speed,
    include_turning,
  )
  return (
    torch.mean(torch.square(clearance_deficit) * supported_swing.float(), dim=1)
    * gait_mask.float()
  )


def walk_air_time_tracking(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  target_air_time: float,
  std: float,
  minimum_support_time: float = 0.04,
  command_name: str = "twist",
  minimum_command: float = 0.1,
  maximum_forward_speed: float = 0.8,
  include_turning: bool = True,
) -> torch.Tensor:
  """Penalize walk-style landings outside the expert swing duration."""
  if std <= 0.0:
    raise ValueError("std must be positive.")
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.last_air_time is not None
  assert sensor.data.current_contact_time is not None
  first_contact = sensor.compute_first_contact(env.step_dt)
  error = torch.abs(sensor.data.last_air_time - target_air_time) / std
  error = torch.clamp(error, max=1.0)
  support = torch.flip(sensor.data.current_contact_time, dims=(1,))
  supported_landing = first_contact & (support > minimum_support_time)
  landing_error = torch.square(error) * supported_landing.float()
  gait_mask = _walk_style_mask(
    env,
    command_name,
    minimum_command,
    maximum_forward_speed,
    include_turning,
  )
  return torch.sum(landing_error, dim=1) * gait_mask.float()


def touchdown_foot_velocity(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  feet_cfg: SceneEntityCfg,
  velocity_deadband: float,
  maximum_velocity: float,
  command_name: str = "twist",
  minimum_command: float = 0.1,
  maximum_forward_speed: float = 0.8,
  include_turning: bool = True,
) -> torch.Tensor:
  """Penalize excessive horizontal foot speed at the first contact step."""
  if maximum_velocity <= velocity_deadband:
    raise ValueError("maximum_velocity must exceed velocity_deadband.")
  asset: Entity = env.scene[feet_cfg.name]
  sensor: ContactSensor = env.scene[sensor_name]
  first_contact = sensor.compute_first_contact(env.step_dt)
  speed = torch.linalg.vector_norm(
    asset.data.body_link_lin_vel_w[:, feet_cfg.body_ids, :2], dim=-1
  )
  excess = torch.relu(speed - velocity_deadband)
  excess = torch.clamp(excess, max=maximum_velocity - velocity_deadband)
  gait_mask = _walk_style_mask(
    env,
    command_name,
    minimum_command,
    maximum_forward_speed,
    include_turning,
  )
  return (
    torch.sum(torch.square(excess) * first_contact.float(), dim=1)
    * gait_mask.float()
  )


def turn_lateral_air_time(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  minimum_air_time: float,
  full_reward_air_time: float,
  minimum_support_time: float = 0.04,
  command_name: str = "twist",
) -> torch.Tensor:
  """Reward alternating single-support steps during turn or lateral commands."""
  if full_reward_air_time <= minimum_air_time:
    raise ValueError("full_reward_air_time must exceed minimum_air_time.")
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.last_air_time is not None
  assert sensor.data.current_contact_time is not None
  term = env.command_manager.get_term(command_name)
  command_mode = getattr(term, "command_mode", None)
  if command_mode is None:
    raise RuntimeError("Turn air-time reward requires command_mode.")
  first_contact = sensor.compute_first_contact(env.step_dt)
  support = torch.flip(sensor.data.current_contact_time, dims=(1,))
  valid_landing = first_contact & (support > minimum_support_time)
  progress = (
    sensor.data.last_air_time - minimum_air_time
  ) / (full_reward_air_time - minimum_air_time)
  progress = torch.clamp(progress, min=0.0, max=1.0)
  reward = torch.sum(progress * valid_landing.float(), dim=1)
  non_forward_mode = (command_mode == COMMAND_MODE_TURNING) | (
    command_mode == COMMAND_MODE_LATERAL
  )
  return reward * non_forward_mode.float()


def turn_lateral_contact_pattern(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  minimum_contact_time: float = 0.02,
  command_name: str = "twist",
) -> torch.Tensor:
  """Reward exactly one supporting foot during pure turning or lateral motion."""
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.current_contact_time is not None
  term = env.command_manager.get_term(command_name)
  command_mode = getattr(term, "command_mode", None)
  if command_mode is None:
    raise RuntimeError("Turn contact reward requires command_mode.")
  contact = sensor.data.current_contact_time > minimum_contact_time
  single_support = contact.sum(dim=1) == 1
  non_forward_mode = (command_mode == COMMAND_MODE_TURNING) | (
    command_mode == COMMAND_MODE_LATERAL
  )
  return single_support.float() * non_forward_mode.float()


def turn_lateral_air_time_dense(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  turn_air_time_threshold: float,
  lateral_air_time_threshold: float,
  minimum_contact_time: float = 0.02,
  command_name: str = "twist",
) -> torch.Tensor:
  """Reward swing-foot air time during valid turn/lateral single support."""
  if turn_air_time_threshold <= 0.0 or lateral_air_time_threshold <= 0.0:
    raise ValueError("Air-time thresholds must be positive.")
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.current_contact_time is not None
  assert sensor.data.current_air_time is not None
  term = env.command_manager.get_term(command_name)
  command_mode = getattr(term, "command_mode", None)
  if command_mode is None:
    raise RuntimeError("Turn air-time reward requires command_mode.")
  contact = sensor.data.current_contact_time > minimum_contact_time
  single_support = contact.sum(dim=1) == 1
  swing_air_time = torch.where(
    contact,
    torch.zeros_like(sensor.data.current_air_time),
    sensor.data.current_air_time,
  )
  threshold = torch.where(
    command_mode == COMMAND_MODE_TURNING,
    torch.full_like(swing_air_time[:, 0], turn_air_time_threshold),
    torch.full_like(swing_air_time[:, 0], lateral_air_time_threshold),
  )
  within_target = swing_air_time <= threshold.unsqueeze(1)
  dense_reward = (
    (swing_air_time / threshold.unsqueeze(1)) * within_target.float()
  ).sum(dim=1)
  non_forward_mode = (command_mode == COMMAND_MODE_TURNING) | (
    command_mode == COMMAND_MODE_LATERAL
  )
  valid = single_support & non_forward_mode
  return dense_reward * valid.float()


def undesired_contacts(
  env: ManagerBasedRlEnv, sensor_name: str, threshold: float = 1.0
) -> torch.Tensor:
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.force_history is not None
  force = torch.linalg.vector_norm(sensor.data.force_history, dim=-1).amax(dim=2)
  return torch.sum((force > threshold).float(), dim=1)


def _foot_force(env: ManagerBasedRlEnv, sensor_name: str) -> torch.Tensor:
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.force_history is not None
  return torch.linalg.vector_norm(sensor.data.force_history, dim=-1).mean(dim=2)


def _stable_stand_weight(
  env: ManagerBasedRlEnv,
  sensor_name: str,
  torso_cfg: SceneEntityCfg,
  command_name: str,
  command_threshold: float,
  planar_speed_scale: float,
  torso_ang_vel_scale: float,
  contact_force_threshold: float,
) -> torch.Tensor:
  asset: Entity = env.scene[torso_cfg.name]
  command = _command(env, command_name)
  command_magnitude = torch.linalg.vector_norm(command[:, :2], dim=1) + torch.abs(
    command[:, 2]
  )
  planar_speed = torch.linalg.vector_norm(asset.data.root_link_lin_vel_b[:, :2], dim=1)
  quat = asset.data.body_link_quat_w[:, torso_cfg.body_ids, :].squeeze(1)
  ang_vel_w = asset.data.body_link_ang_vel_w[:, torso_cfg.body_ids, :].squeeze(1)
  torso_ang_speed = torch.linalg.vector_norm(
    quat_apply_inverse(quat, ang_vel_w)[:, :2], dim=1
  )
  sensor: ContactSensor = env.scene[sensor_name]
  assert sensor.data.force_history is not None
  peak_force = torch.linalg.vector_norm(sensor.data.force_history, dim=-1).amax(dim=2)
  double_support = torch.all(peak_force > contact_force_threshold, dim=1)
  motion_weight = torch.exp(-torch.square(planar_speed / planar_speed_scale))
  motion_weight *= torch.exp(-torch.square(torso_ang_speed / torso_ang_vel_scale))
  return (
    (command_magnitude < command_threshold).float()
    * double_support.float()
    * motion_weight
  )


def stable_stand_hip_roll_norm(
  env: ManagerBasedRlEnv,
  asset_cfg: SceneEntityCfg,
  torso_cfg: SceneEntityCfg,
  sensor_name: str,
  command_name: str = "twist",
  command_threshold: float = 0.1,
  planar_speed_scale: float = 0.2,
  torso_ang_vel_scale: float = 0.5,
  contact_force_threshold: float = 5.0,
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  default = asset.data.default_joint_pos
  assert default is not None
  error = asset.data.joint_pos[:, asset_cfg.joint_ids] - default[:, asset_cfg.joint_ids]
  weight = _stable_stand_weight(
    env,
    sensor_name,
    torso_cfg,
    command_name,
    command_threshold,
    planar_speed_scale,
    torso_ang_vel_scale,
    contact_force_threshold,
  )
  return torch.linalg.vector_norm(error, dim=1) * weight


def stable_stand_feet_fore_aft_l1(
  env: ManagerBasedRlEnv,
  feet_cfg: SceneEntityCfg,
  torso_cfg: SceneEntityCfg,
  sensor_name: str,
  position_deadband: float = 0.02,
  command_name: str = "twist",
  command_threshold: float = 0.1,
  planar_speed_scale: float = 0.2,
  torso_ang_vel_scale: float = 0.5,
  contact_force_threshold: float = 5.0,
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  feet = _feet_positions_b(asset, feet_cfg)
  error = torch.sum(torch.relu(torch.abs(feet[:, :, 0]) - position_deadband), dim=1)
  weight = _stable_stand_weight(
    env,
    sensor_name,
    torso_cfg,
    command_name,
    command_threshold,
    planar_speed_scale,
    torso_ang_vel_scale,
    contact_force_threshold,
  )
  return error * weight


def stable_stand_feet_lateral_center_l1(
  env: ManagerBasedRlEnv,
  feet_cfg: SceneEntityCfg,
  torso_cfg: SceneEntityCfg,
  sensor_name: str,
  center_deadband: float = 0.01,
  command_name: str = "twist",
  command_threshold: float = 0.1,
  planar_speed_scale: float = 0.2,
  torso_ang_vel_scale: float = 0.5,
  contact_force_threshold: float = 5.0,
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  feet = _feet_positions_b(asset, feet_cfg)
  center = 0.5 * (feet[:, 0, 1] + feet[:, 1, 1])
  error = torch.relu(torch.abs(center) - center_deadband)
  weight = _stable_stand_weight(
    env,
    sensor_name,
    torso_cfg,
    command_name,
    command_threshold,
    planar_speed_scale,
    torso_ang_vel_scale,
    contact_force_threshold,
  )
  return error * weight


def feet_support_roll_l2(
  env: ManagerBasedRlEnv,
  feet_cfg: SceneEntityCfg,
  sensor_name: str,
  velocity_command_name: str = "twist",
  contact_force_threshold: float = 5.0,
) -> torch.Tensor:
  asset: Entity = env.scene[feet_cfg.name]
  quat = asset.data.body_link_quat_w[:, feet_cfg.body_ids, :]
  gravity = asset.data.gravity_vec_w.unsqueeze(1).expand(-1, len(feet_cfg.body_ids), -1)
  roll_error = torch.square(quat_apply_inverse(quat, gravity)[:, :, 1])
  support = (_foot_force(env, sensor_name) > contact_force_threshold).float()
  return (
    torch.sum(roll_error * support, dim=1)
    * moving_mask(env, velocity_command_name).float()
  )


def ankle_roll_l2(
  env: ManagerBasedRlEnv, asset_cfg: SceneEntityCfg
) -> torch.Tensor:
  asset: Entity = env.scene[asset_cfg.name]
  default = asset.data.default_joint_pos
  assert default is not None
  error = asset.data.joint_pos[:, asset_cfg.joint_ids] - default[:, asset_cfg.joint_ids]
  return torch.linalg.vector_norm(error, dim=1)


def ankle_roll_action_rate_l2(
  env: ManagerBasedRlEnv,
  asset_cfg: SceneEntityCfg,
  sensor_name: str,
  contact_force_threshold: float = 20.0,
  velocity_command_name: str = "twist",
) -> torch.Tensor:
  delta = (
    env.action_manager.action[:, asset_cfg.joint_ids]
    - env.action_manager.prev_action[:, asset_cfg.joint_ids]
  )
  loaded = (_foot_force(env, sensor_name) > contact_force_threshold).float()
  return (
    torch.sum(torch.square(delta) * loaded, dim=1)
    * moving_mask(env, velocity_command_name).float()
  )

