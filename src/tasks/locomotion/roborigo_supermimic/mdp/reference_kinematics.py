# Copyright (c) 2026-2027 zh
"""
内容：
    从RoboRigo MJCF解析双腿串联链，以同一广义状态计算大腿、膝、足位置和足速。
    父子树递推沿用同目录结构化动力学的广义状态约定。
"""

from __future__ import annotations

import mujoco
import numpy as np
import torch
from torch import nn

from src.assets.robots.roborigo.roborigo_reference import (
    FOOT_NAMES,
    FOOT_SITE_PARENT,
    JOINT_NAMES,
    ROBORIGO_XML,
    SOLE_OFFSET_M,
)

from .reference_rotations import axis_angle_to_mat, mm3, mv3, quat_to_mat


# 每条腿在链上取三个代表点：髋（第0个刚体）、膝（第3个刚体，膝关节之后）和足端site。
LIMB_LEVELS = (0, 3)


class RoboRigoKinematics(nn.Module):
    """双腿六自由度串联链的可微正运动学；几何常量从 MJCF 读取并注册为 buffer。"""

    def __init__(self, device="cpu"):
        super().__init__()
        model = mujoco.MjModel.from_xml_path(str(ROBORIGO_XML))
        joint_index = {name: index for index, name in enumerate(JOINT_NAMES)}
        offsets, rotations, axes, chain_joints = [], [], [], []
        for parent in FOOT_SITE_PARENT:
            bodies, joints = [], []
            body = model.body(parent).id
            while True:
                bodies.append(body)
                joint = int(model.body_jntadr[body])
                joints.append(joint_index[model.joint(joint).name])
                parent_body = int(model.body_parentid[body])
                if model.body(parent_body).name.startswith("base"):
                    break
                body = parent_body
            bodies.reverse()
            joints.reverse()
            offsets.append(np.stack([model.body_pos[body] for body in bodies]))
            rotations.append(np.stack([model.body_quat[body] for body in bodies]))
            axes.append(np.stack([model.jnt_axis[model.body_jntadr[body]] for body in bodies]))
            chain_joints.append(np.asarray(joints, dtype=np.int64))
        lengths = {len(entry) for entry in offsets}
        assert len(lengths) == 1, lengths
        self.chain_length = lengths.pop()
        assert len(LIMB_LEVELS) == 2 and LIMB_LEVELS[1] == 3
        self.register_buffer("offsets", torch.tensor(np.stack(offsets), dtype=torch.float32, device=device))
        self.register_buffer("rotations", quat_to_mat(torch.tensor(np.stack(rotations), dtype=torch.float32,
                                                                 device=device)))
        self.register_buffer("axes", torch.tensor(np.stack(axes), dtype=torch.float32, device=device))
        self.register_buffer("joint_index", torch.tensor(np.stack(chain_joints), dtype=torch.long, device=device))
        self.register_buffer("site_offsets", torch.tensor(
            np.full((len(FOOT_NAMES), 3), SOLE_OFFSET_M) * np.array((0.0, 0.0, 1.0)), dtype=torch.float32,
            device=device))

    def foot_yaw(self, rotation, joints):
        """按双腿足端刚体航向恢复足底yaw。"""
        legs = self.offsets.shape[0]
        angles = joints.index_select(-1, self.joint_index.reshape(-1)).reshape(
            *joints.shape[:-1], *self.joint_index.shape)
        frames = rotation.unsqueeze(-3).expand(*rotation.shape[:-2], legs, 3, 3)
        for level in range(self.chain_length):
            rot_offset = mm3(frames, self.rotations[:, level])
            frames = mm3(rot_offset, axis_angle_to_mat(self.axes[:, level], angles[..., level]))
        return torch.atan2(frames[..., 1, 0], frames[..., 0, 0])

    def forward(self, p, R, v, w, q, qd):
        """返回髋2／膝2／足2位置和足2线速度，保留任意前置批次维度。"""
        legs = self.offsets.shape[0]
        angles = q.index_select(-1, self.joint_index.reshape(-1)).reshape(*q.shape[:-1], *self.joint_index.shape)
        rates = qd.index_select(-1, self.joint_index.reshape(-1)).reshape(*qd.shape[:-1], *self.joint_index.shape)
        batch = p.shape[:-1]
        position = p.unsqueeze(-2).expand(*batch, legs, 3)
        rotation = R.unsqueeze(-3).expand(*batch, legs, 3, 3)
        velocity = v.unsqueeze(-2).expand(*batch, legs, 3)
        angular = w.unsqueeze(-2).expand(*batch, legs, 3)
        hips, knees = [], []
        for level in range(self.chain_length):
            displacement = mv3(rotation, self.offsets[:, level])
            position = position + displacement
            rot_offset = mm3(rotation, self.rotations[:, level])
            rotation = mm3(rot_offset, axis_angle_to_mat(self.axes[:, level], angles[..., level]))
            omega = angular + mv3(rot_offset, self.axes[:, level]) * rates[..., level, None]
            velocity = velocity + torch.cross(angular, displacement, dim=-1)
            angular = omega
            if level == LIMB_LEVELS[0]:
                hips.append(position)
            elif level == LIMB_LEVELS[1]:
                knees.append(position)
        displacement = mv3(rotation, self.site_offsets)
        feet = position + displacement
        foot_velocities = velocity + torch.cross(angular, displacement, dim=-1)
        return torch.cat((*hips, *knees, feet), dim=-2), foot_velocities
