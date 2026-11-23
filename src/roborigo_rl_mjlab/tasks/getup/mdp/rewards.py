"""起身任务的奖励项（单一 RoboRigo 起身任务 = 原 progress 配方）。

判据类（uprightness / stable_stand / motion_penalty）来自原基线任务，
引导类（GetUpHeightProgress / guide_* / stand_pose_*）来自原 progress 变体。
"""

from __future__ import annotations

import torch
from mjlab.managers.scene_entity_config import SceneEntityCfg


def _root_height(env) -> torch.Tensor:
  robot = env.scene["robot"]
  return robot.data.root_link_pos_w[:, 2] - env.scene.env_origins[:, 2]


class GetUpHeightProgress:
  """Potential-difference reward: lifting pays; holding height earns zero."""

  def __init__(self, cfg, env):
    self._env = env
    params = cfg.params
    self.min_z = float(params.get("min_z", 0.06))
    self.target_z = float(params.get("target_z", 0.365))
    if self.target_z <= self.min_z:
      raise ValueError("target_z must exceed min_z")
    self._previous_potential = torch.zeros(env.num_envs, device=env.device)
    self.reset(torch.arange(env.num_envs, device=env.device))

  def _potential(self, height: torch.Tensor) -> torch.Tensor:
    return ((height - self.min_z) / (self.target_z - self.min_z)).clamp(0.0, 1.0)

  def reset(self, env_ids: torch.Tensor | slice | None) -> None:
    if env_ids is None:
      env_ids = slice(None)
    self._previous_potential[env_ids] = self._potential(_root_height(self._env)[env_ids])

  def __call__(self, env, **kwargs) -> torch.Tensor:
    del kwargs  # Configuration values were consumed during initialization.
    height = _root_height(env)
    potential = self._potential(height)
    # Return a plain potential delta. RewardManager applies dt to reward rates,
    # so this is accumulated as Phi(s') - Phi(s); holding a pose earns zero.
    progress = (potential - self._previous_potential) / env.step_dt
    self._previous_potential.copy_(potential)
    return progress


def _sigmoid_gate(value: torch.Tensor, threshold: float, width: float) -> torch.Tensor:
  return torch.sigmoid((value - threshold) / width)


def _support_state(env, feet_sensor: str, nonfoot_sensor: str):
  robot = env.scene["robot"]
  torso_id = robot.find_bodies("torso_link")[0][0]
  quat = robot.data.body_link_quat_w[:, torso_id]
  up = 1.0 - 2.0 * (quat[:, 1].square() + quat[:, 2].square())
  height = _root_height(env)
  angular_speed = robot.data.body_link_ang_vel_w[:, torso_id].norm(dim=-1)
  linear_speed = robot.data.body_link_lin_vel_w[:, torso_id].norm(dim=-1)
  feet_force = env.scene[feet_sensor].data.force
  nonfoot_force = env.scene[nonfoot_sensor].data.force
  assert feet_force is not None and nonfoot_force is not None
  feet_force = feet_force.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  nonfoot_force = nonfoot_force.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  return height, up, feet_force, nonfoot_force, angular_speed, linear_speed


def guide_height(env) -> torch.Tensor:
  """Smooth, non-sparse height quality; useful before success height."""
  height = _root_height(env)
  return _sigmoid_gate(height, 0.30, 0.06)


def guide_uprightness(env) -> torch.Tensor:
  """Broad uprightness gradient from horizontal through vertical torso."""
  robot = env.scene["robot"]
  torso_id = robot.find_bodies("torso_link")[0][0]
  quat = robot.data.body_link_quat_w[:, torso_id]
  up = 1.0 - 2.0 * (quat[:, 1].square() + quat[:, 2].square())
  return _sigmoid_gate(up, 0.50, 0.25)


def guide_foot_support(env, feet_sensor: str = "feet_ground_contact") -> torch.Tensor:
  force = env.scene[feet_sensor].data.force
  assert force is not None
  force = force.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  return _sigmoid_gate(force, 5.0, 5.0)


def guide_nonfoot_clearance(
  env, nonfoot_sensor: str = "getup_nonfoot_contact"
) -> torch.Tensor:
  force = env.scene[nonfoot_sensor].data.force
  assert force is not None
  force = force.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  return torch.sigmoid((5.0 - force) / 10.0)


def guide_stability(
  env,
  feet_sensor: str = "feet_ground_contact",
  nonfoot_sensor: str = "getup_nonfoot_contact",
) -> torch.Tensor:
  """Reward low motion only once some stand-up progress is present."""
  height, up, feet_force, _, angular_speed, linear_speed = _support_state(
    env, feet_sensor, nonfoot_sensor
  )
  posture_progress = torch.stack(
    (
      _sigmoid_gate(height, 0.30, 0.06),
      _sigmoid_gate(up, 0.50, 0.25),
      _sigmoid_gate(feet_force, 5.0, 5.0),
    ),
    dim=-1,
  ).amax(dim=-1)
  stillness = 0.5 * torch.exp(-angular_speed.square() / 4.0) + 0.5 * torch.exp(
    -linear_speed.square() / 4.0
  )
  return posture_progress * stillness


def stand_pose_readiness(
  env,
  feet_sensor: str = "feet_ground_contact",
  nonfoot_sensor: str = "getup_nonfoot_contact",
) -> torch.Tensor:
  """Smoothly increase nominal-pose guidance as recovery matures."""
  height, up, feet_force, _, _, _ = _support_state(env, feet_sensor, nonfoot_sensor)
  height_progress = _sigmoid_gate(height, 0.20, 0.10)
  upright_progress = _sigmoid_gate(up, 0.10, 0.45)
  support_progress = _sigmoid_gate(feet_force, 8.0, 12.0)
  return 0.45 * height_progress + 0.35 * upright_progress + 0.20 * support_progress


def stand_pose_quality(
  env,
  asset_cfg,
  feet_sensor: str = "feet_ground_contact",
  nonfoot_sensor: str = "getup_nonfoot_contact",
  pose_std: float = 0.55,
) -> torch.Tensor:
  """Dense full-body guidance toward the configured default joint position."""
  robot = env.scene[asset_cfg.name]
  default = robot.data.default_joint_pos[:, asset_cfg.joint_ids]
  current = robot.data.joint_pos[:, asset_cfg.joint_ids]
  mean_abs_error = (current - default).abs().mean(dim=-1)
  pose_score = torch.exp(-mean_abs_error / max(float(pose_std), 1e-4))
  return stand_pose_readiness(env, feet_sensor, nonfoot_sensor) * pose_score


def stand_pose_settling(
  env,
  asset_cfg,
  feet_sensor: str = "feet_ground_contact",
  nonfoot_sensor: str = "getup_nonfoot_contact",
  velocity_scale: float = 2.0,
) -> torch.Tensor:
  """Favor low joint velocity near the nominal pose, without damping recovery."""
  robot = env.scene[asset_cfg.name]
  default = robot.data.default_joint_pos[:, asset_cfg.joint_ids]
  current = robot.data.joint_pos[:, asset_cfg.joint_ids]
  velocity = robot.data.joint_vel[:, asset_cfg.joint_ids]
  pose_error = (current - default).abs().mean(dim=-1)
  pose_gate = torch.exp(-pose_error / 0.45)
  stillness = torch.exp(-velocity.square().mean(dim=-1) / max(float(velocity_scale) ** 2, 1e-6))
  return stand_pose_readiness(env, feet_sensor, nonfoot_sensor) * pose_gate * stillness


def normalized_actuator_effort(env, effort_scale: float = 5.0) -> torch.Tensor:
  """Mean squared motor effort relative to a nominal 5-Nm scale.

  This uses the simulator's actual actuator force, not joint velocity or policy
  action magnitude. Squaring discourages sustained high torque while keeping
  sign-independent gradients around zero.
  """
  if effort_scale <= 0.0:
    raise ValueError("effort_scale must be positive")
  force = env.scene["robot"].data.actuator_force
  if force.shape[-1] == 0:
    return torch.zeros(env.num_envs, device=env.device)
  return (force / float(effort_scale)).square().mean(dim=-1)


def _torso(env):
  robot = env.scene["robot"]
  idx = robot.find_bodies("torso_link")[0][0]
  quat = robot.data.body_link_quat_w[:, idx]
  # Quaternion convention is wxyz. z component of the body-up vector.
  up = 1.0 - 2.0 * (quat[:, 1].square() + quat[:, 2].square())
  height = robot.data.body_link_pos_w[:, idx, 2] - env.scene.env_origins[:, 2]
  return robot, idx, up, height


def uprightness(env) -> torch.Tensor:
  _, _, up, _ = _torso(env)
  return torch.clamp((up + 0.2) / 1.2, 0.0, 1.0)


def stable_stand(env, feet_sensor: str, nonfoot_sensor: str, min_height: float = 0.35) -> torch.Tensor:
  robot, idx, up, _ = _torso(env)
  height = robot.data.root_link_pos_w[:, 2] - env.scene.env_origins[:, 2]
  ang = robot.data.body_link_ang_vel_w[:, idx].norm(dim=-1)
  lin = robot.data.body_link_lin_vel_w[:, idx].norm(dim=-1)
  feet = env.scene[feet_sensor].data.force
  nonfeet = env.scene[nonfoot_sensor].data.force
  assert feet is not None and nonfeet is not None
  feet_force = feet.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  nonfoot_force = nonfeet.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  # Mirror the independent strict evaluator: height, <=30 degree torso tilt,
  # ankle support, no body support, and low torso angular speed.
  supported = ((height > min_height) & (up >= 0.8660254)
               & (feet_force > 5.0) & (nonfoot_force < 5.0) & (ang < 1.0))
  return supported.float() * torch.exp(-lin.square() / 0.5)


def motion_penalty(env, asset_cfg: SceneEntityCfg = SceneEntityCfg("robot")) -> torch.Tensor:
  robot = env.scene[asset_cfg.name]
  return robot.data.joint_vel.square().mean(dim=-1)
