"""起身任务的观测项（单一 Roborigo 起身任务）。"""

from __future__ import annotations

import torch


def torso_height(env) -> torch.Tensor:
  robot = env.scene["robot"]
  torso_id = robot.find_bodies("torso_link")[0][0]
  return (robot.data.body_link_pos_w[:, torso_id, 2] - env.scene.env_origins[:, 2]).unsqueeze(-1)


def root_height(env) -> torch.Tensor:
  robot = env.scene["robot"]
  z = robot.data.root_link_pos_w[:, 2] - env.scene.env_origins[:, 2]
  return z.unsqueeze(-1)


def _contact_signal(env, sensor_name: str) -> torch.Tensor:
  force = env.scene[sensor_name].data.force
  assert force is not None
  magnitude = force.norm(dim=-1).reshape(env.num_envs, -1).amax(dim=-1)
  # Bound the signal and put it near unit scale for the normalized policy input.
  return (magnitude.clamp(0.0, 100.0) / 100.0).unsqueeze(-1)


def foot_contact_signal(env, sensor_name: str = "feet_ground_contact") -> torch.Tensor:
  return _contact_signal(env, sensor_name)


def nonfoot_contact_signal(env, sensor_name: str = "getup_nonfoot_contact") -> torch.Tensor:
  return _contact_signal(env, sensor_name)
