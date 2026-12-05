"""Left-right policy symmetry for the Roborigo amp_loco observation layout.

mjlab stacks observations per *term*, not per frame: every term contributes
``history_length`` flattened frames (oldest → newest) and terms are
concatenated in config order. That differs from DroidUpE1's whole-frame
layout, so the mirror functions here are rewritten for the Roborigo blocks.

Sagittal reflection M = diag(1, -1, 1):

- angular velocity transforms with signs (-1, +1, -1) (axial vector);
- vectors transform with (+1, -1, +1) (gravity, linear velocity, position);
- commands transform with (+1, -1, -1) (vy and yaw flip);
- joints swap left/right. Roborigo's right-side joint axes equal the mirrored
  left axes (``a' = M a``), and conjugating a rotation by a reflection
  negates its angle (``M R(a, q) M = R(Ma, -q)``), so *every* joint flips
  sign under the swap. The default home pose and per-pattern action scales
  are symmetric under exactly this map, which keeps action targets and
  ``joint_pos_rel`` consistent.
- a relative 6D rotation (first two rotation-matrix columns) transforms as
  ``M R M``, i.e. column signs ((+1, -1), (-1, +1), (+1, -1)).
"""

from __future__ import annotations

import torch

from roborigo_rl_mjlab.tasks.amp_loco.config.roborigo.env_cfgs import ROBORIGO_AMP_BODY_NAMES

HISTORY_LENGTH = 5
ACTOR_OBS_DIM = 72 * HISTORY_LENGTH  # 360

# Per-frame actor term layout (term order from amp_env_cfg._actor_terms):
# ang_vel(3), gravity(3), command(3), joint_pos(21), joint_vel(21), actions(21).

_JOINT_NAMES = (
  [f"left_{p}_joint" for p in
   ("thigh_pitch", "thigh_roll", "thigh_yaw", "knee", "ankle_pitch", "ankle_roll")]
  + [f"right_{p}_joint" for p in
     ("thigh_pitch", "thigh_roll", "thigh_yaw", "knee", "ankle_pitch", "ankle_roll")]
  + ["torso_joint"]
  + [f"left_{p}_joint" for p in ("arm_pitch", "arm_roll", "arm_yaw", "elbow_pitch")]
  + [f"right_{p}_joint" for p in ("arm_pitch", "arm_roll", "arm_yaw", "elbow_pitch")]
)
_JOINT_SWAP = tuple(
  _JOINT_NAMES.index(n.replace("left_", "right_") if n.startswith("left_")
                     else n.replace("right_", "left_"))
  for n in _JOINT_NAMES
)

_AXIAL_SIGN = (-1.0, 1.0, -1.0)
_POLAR_SIGN = (1.0, -1.0, 1.0)
_COMMAND_SIGN = (1.0, -1.0, -1.0)
# Body order: ROBORIGO_AMP_BODY_NAMES.
_BODY_SWAP = tuple(ROBORIGO_AMP_BODY_NAMES.index(
  n.replace("left_", "right_") if n.startswith("left_")
  else n.replace("right_", "left_")
) for n in ROBORIGO_AMP_BODY_NAMES)


def _mirror_joints(value: torch.Tensor) -> torch.Tensor:
  """Swap left/right joints and flip the sign (``value: (..., 21)``)."""
  index = torch.tensor(_JOINT_SWAP, device=value.device)
  return value[..., index] * -1.0


def _mirror_actor(value: torch.Tensor) -> torch.Tensor:
  """Mirror an actor observation (``value: (..., 360)``)."""
  if value.shape[-1] != ACTOR_OBS_DIM:
    raise ValueError(f"Actor obs width must be {ACTOR_OBS_DIM}, got {value.shape[-1]}.")
  frames = HISTORY_LENGTH
  out = value.clone()
  # Per-term blocks of `frames` flattened per-term frames; each frame gets the
  # same uniform transform, so tiling the signs over the block is exact.
  out[..., 0:3 * frames] *= value.new_tensor(_AXIAL_SIGN).repeat(frames)
  out[..., 3 * frames:6 * frames] *= value.new_tensor(_POLAR_SIGN).repeat(frames)
  out[..., 6 * frames:9 * frames] *= value.new_tensor(_COMMAND_SIGN).repeat(frames)
  for start in (9 * frames, 30 * frames, 51 * frames):
    block = value[..., start:start + 21 * frames].reshape(*value.shape[:-1], frames, 21)
    out[..., start:start + 21 * frames] = _mirror_joints(block).reshape(*value.shape[:-1], -1)
  return out


def _mirror_critic(value: torch.Tensor) -> torch.Tensor:
  """Mirror a critic observation (``value: (..., 925)``)."""
  frames = HISTORY_LENGTH
  actor_end = ACTOR_OBS_DIM
  lin_vel_end = actor_end + 3 * frames  # root_lin_vel_b: 15
  contact_end = lin_vel_end + 2 * frames  # feet_contact: 10
  body_pos_end = contact_end + frames * len(_BODY_SWAP) * 3  # body_pos_b: 180
  body_ori_end = body_pos_end + frames * len(_BODY_SWAP) * 6  # body_ori_b: 360
  if value.shape[-1] != body_ori_end:
    raise ValueError(f"Critic obs width must be {body_ori_end}, got {value.shape[-1]}.")
  out = value.clone()
  out[..., :actor_end] = _mirror_actor(value[..., :actor_end])
  out[..., actor_end:lin_vel_end] *= value.new_tensor(_POLAR_SIGN).repeat(frames)
  contact = value[..., lin_vel_end:contact_end].reshape(*value.shape[:-1], frames, 2)
  out[..., lin_vel_end:contact_end] = contact[..., (1, 0)].reshape(*value.shape[:-1], -1)
  body_swap = torch.tensor(_BODY_SWAP, device=value.device)
  pos = value[..., contact_end:body_pos_end].reshape(
    *value.shape[:-1], frames, len(_BODY_SWAP), 3
  )
  out[..., contact_end:body_pos_end] = (
    pos[..., body_swap, :] * pos.new_tensor(_POLAR_SIGN)
  ).reshape(*value.shape[:-1], -1)
  ori = value[..., body_pos_end:body_ori_end].reshape(
    *value.shape[:-1], frames, len(_BODY_SWAP), 3, 2
  )
  ori_sign = ori.new_tensor(((1.0, -1.0), (-1.0, 1.0), (1.0, -1.0)))
  out[..., body_pos_end:body_ori_end] = (
    ori[..., body_swap, :, :] * ori_sign
  ).reshape(*value.shape[:-1], -1)
  return out


def data_augmentation_func(
  obs: torch.Tensor | None = None,
  actions: torch.Tensor | None = None,
  env=None,
  obs_type: str = "policy",
):
  """Append mirrored samples (legacy interface used by rsl_rl_amp AMPPPO).

  Returns ``(obs_aug, actions_aug)`` with the batch doubled along dim 0;
  the first half is the original input.
  """
  del env  # The Roborigo layout is static; no env-specific resolution needed.
  obs_aug = None
  if obs is not None:
    mirror = _mirror_critic if obs_type == "critic" else _mirror_actor
    obs_aug = torch.cat((obs, mirror(obs)), dim=0)
  actions_aug = None
  if actions is not None:
    actions_aug = torch.cat((actions, _mirror_joints(actions)), dim=0)
  return obs_aug, actions_aug
