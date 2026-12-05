"""Reset helpers for the no-AMP Roborigo get-up task."""
from __future__ import annotations

import torch
from mjlab.managers.scene_entity_config import SceneEntityCfg


def _quat_from_rpy(roll: torch.Tensor, pitch: torch.Tensor, yaw: torch.Tensor) -> torch.Tensor:
  cr, sr = torch.cos(roll / 2), torch.sin(roll / 2)
  cp, sp = torch.cos(pitch / 2), torch.sin(pitch / 2)
  cy, sy = torch.cos(yaw / 2), torch.sin(yaw / 2)
  return torch.stack((cr * cp * cy + sr * sp * sy,
                      sr * cp * cy - cr * sp * sy,
                      cr * sp * cy + sr * cp * sy,
                      cr * cp * sy - sr * sp * cy), dim=-1)


def reset_to_fallen_pose(
  env,
  env_ids: torch.Tensor | None,
  asset_cfg: SceneEntityCfg = SceneEntityCfg("robot"),
  joint_position_noise: float = 0.12,
  joint_velocity_noise: float = 0.15,
) -> None:
  """Randomize prone, supine, and lateral initial states without motion data."""
  if env_ids is None:
    env_ids = torch.arange(env.num_envs, device=env.device)
  if len(env_ids) == 0:
    return
  robot = env.scene[asset_cfg.name]
  n = len(env_ids)
  device = env.device
  # Balanced four-way lying mixture: face-up/down and either side; all
  # centers are horizontal (never an upright reset).
  mode = torch.randint(0, 4, (n,), device=device)
  roll_center = torch.where(mode == 2, torch.pi / 2,
                  torch.where(mode == 3, -torch.pi / 2, 0.0))
  pitch_center = torch.where(mode == 0, torch.pi / 2,
                   torch.where(mode == 1, -torch.pi / 2, 0.0))
  roll = roll_center + (torch.rand(n, device=device) - 0.5) * 0.35
  pitch = pitch_center + (torch.rand(n, device=device) - 0.5) * 0.35
  yaw = (torch.rand(n, device=device) * 2 - 1) * torch.pi
  quat = _quat_from_rpy(roll, pitch, yaw)
  # A low root start lets the torso/limbs contact the plane; per-pose height
  # variation avoids relying on one perfectly collision-free placement.
  pos = env.scene.env_origins[env_ids].clone()
  pos[:, :2] += (torch.rand((n, 2), device=device) - 0.5) * 0.12
  pos[:, 2] += 0.20 + torch.rand(n, device=device) * 0.07
  robot.write_root_link_pose_to_sim(torch.cat((pos, quat), dim=-1), env_ids=env_ids)
  robot.write_root_link_velocity_to_sim(torch.zeros((n, 6), device=device), env_ids=env_ids)

  default = robot.data.default_joint_pos[env_ids].clone()
  default += (torch.rand_like(default) * 2 - 1) * joint_position_noise
  limits = robot.data.soft_joint_pos_limits[env_ids]
  default = torch.maximum(torch.minimum(default, limits[..., 1]), limits[..., 0])
  vel = (torch.rand_like(default) * 2 - 1) * joint_velocity_noise
  robot.write_joint_state_to_sim(default, vel, env_ids=env_ids)
