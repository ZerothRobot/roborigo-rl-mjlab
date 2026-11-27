# Copyright (c) 2026-2027 zh
"""内容：定义RoboRigo派生物理视图；完整状态在视图末尾追加四元数，由任务确定其位置。"""

import torch
from torch import Tensor

from .state_spec import ACTION_DIM, FOOT_DIM


HEIGHT = slice(0, 1)
GRAVITY = slice(1, 4)
VELOCITY_HEADING = slice(4, 7)
ANGULAR_BODY = slice(7, 10)
JOINT_OFFSET = slice(10, 10 + ACTION_DIM)
JOINT_VELOCITY = slice(JOINT_OFFSET.stop, JOINT_OFFSET.stop + ACTION_DIM)
HIPS = slice(JOINT_VELOCITY.stop, JOINT_VELOCITY.stop + 3 * FOOT_DIM)
KNEES = slice(HIPS.stop, HIPS.stop + 3 * FOOT_DIM)
FEET = slice(KNEES.stop, KNEES.stop + 3 * FOOT_DIM)
ROBOT_STATE = slice(0, FEET.stop)
POSE = slice(ROBOT_STATE.stop, ROBOT_STATE.stop + 3)
JOINT_ACCELERATION = slice(POSE.stop, POSE.stop + ACTION_DIM)
FOOT_VELOCITY_XY = slice(JOINT_ACCELERATION.stop, JOINT_ACCELERATION.stop + 2 * FOOT_DIM)
CONTACT_FOUND = slice(FOOT_VELOCITY_XY.stop, FOOT_VELOCITY_XY.stop + FOOT_DIM)
FOOT_CONTACT_FORCE = slice(CONTACT_FOUND.stop, CONTACT_FOUND.stop + 3 * FOOT_DIM)
JOINT_TORQUE = slice(FOOT_CONTACT_FORCE.stop, FOOT_CONTACT_FORCE.stop + ACTION_DIM)
CALF_CONTACT_FORCE = slice(JOINT_TORQUE.stop, JOINT_TORQUE.stop + FOOT_DIM)
BASE_CONTACT_FORCE = slice(CALF_CONTACT_FORCE.stop, CALF_CONTACT_FORCE.stop + 1)
COMPUTED_TORQUE = slice(BASE_CONTACT_FORCE.stop, BASE_CONTACT_FORCE.stop + ACTION_DIM)
FOOT_HISTORY_CONTACT = slice(COMPUTED_TORQUE.stop, COMPUTED_TORQUE.stop + FOOT_DIM)
STUMBLE_EVENT = slice(FOOT_HISTORY_CONTACT.stop, FOOT_HISTORY_CONTACT.stop + 1)
CALF_CONTACT_EVENT = slice(STUMBLE_EVENT.stop, STUMBLE_EVENT.stop + FOOT_DIM)
AUXILIARY = slice(JOINT_ACCELERATION.start, CALF_CONTACT_EVENT.stop)
CONTACT_EVENTS = slice(STUMBLE_EVENT.start, CALF_CONTACT_EVENT.stop)
PHYSICAL_DIM = CALF_CONTACT_EVENT.stop
assert PHYSICAL_DIM == 15 + 5 * ACTION_DIM + 18 * FOOT_DIM

# 残差网络布局：位置／旋转修正、速度增量、关节修正／速度增量，随后是独立辅助量。
GENERALIZED_DELTA_DIM = 12 + 2 * ACTION_DIM
MODEL_CONTACT = slice(GENERALIZED_DELTA_DIM + ACTION_DIM, GENERALIZED_DELTA_DIM + ACTION_DIM + FOOT_DIM)
MODEL_HISTORY_CONTACT = slice(12 + 5 * ACTION_DIM + 5 * FOOT_DIM + 1, 12 + 5 * ACTION_DIM + 6 * FOOT_DIM + 1)
MODEL_EVENTS = slice(MODEL_HISTORY_CONTACT.stop, MODEL_HISTORY_CONTACT.stop + FOOT_DIM + 1)
DELTA_DIM = MODEL_EVENTS.stop
assert DELTA_DIM == 12 + 5 * ACTION_DIM + 7 * FOOT_DIM + 2


def yaw_rotate_inverse(vector: Tensor, yaw: Tensor) -> Tensor:
    """绕世界z轴逆旋转；支持[B,3]及[B,K,3]向量。"""
    cosine, sine = yaw.cos(), yaw.sin()
    return torch.stack((cosine * vector[..., 0] + sine * vector[..., 1],
                        -sine * vector[..., 0] + cosine * vector[..., 1], vector[..., 2]), -1)


def pose_delta(before: Tensor, after: Tensor) -> Tensor:
    """位置增量在起点yaw系表达，角增量映射到[-pi,pi]。"""
    difference = after - before
    yaw = before[..., 2]
    return torch.stack((yaw.cos() * difference[..., 0] + yaw.sin() * difference[..., 1],
                        -yaw.sin() * difference[..., 0] + yaw.cos() * difference[..., 1],
                        torch.atan2(difference[..., 2].sin(), difference[..., 2].cos())), -1)


def apply_pose_delta(pose: Tensor, delta: Tensor) -> Tensor:
    yaw = pose[..., 2]
    return torch.stack((pose[..., 0] + yaw.cos() * delta[..., 0] - yaw.sin() * delta[..., 1],
                        pose[..., 1] + yaw.sin() * delta[..., 0] + yaw.cos() * delta[..., 1],
                        yaw + delta[..., 2]), -1)


def normalized_gravity(physical: Tensor) -> Tensor:
    """仅供姿态坐标计算；不投影或改写世界模型的直接状态预测。"""
    gravity = physical[..., GRAVITY]
    return gravity / gravity.norm(dim=-1, keepdim=True).clamp_min(1e-6)


def body_planar_velocity(physical: Tensor) -> Tensor:
    """由heading速度及单位重力恢复body-xy；保留机身倾斜引起的速度投影。"""
    gravity = normalized_gravity(physical)
    gx, gy, gz = gravity.unbind(-1)
    cosine_pitch = gravity[..., 1:].norm(dim=-1).clamp_min(1e-6)
    velocity = physical[..., VELOCITY_HEADING]
    body_x = cosine_pitch * velocity[..., 0] - gx * velocity[..., 2]
    body_y = (-gx * gy / cosine_pitch * velocity[..., 0]
              - gz / cosine_pitch * velocity[..., 1] - gy * velocity[..., 2])
    return torch.stack((body_x, body_y), -1)


def body_vertical_velocity(physical: Tensor) -> Tensor:
    """由heading速度与机身重力恢复body-z速度；倾斜时不能直接取world-z。"""
    gravity = normalized_gravity(physical)
    gx, gy, gz = gravity.unbind(-1)
    # heading以机身x轴的水平投影定向，norm(g_yz)对应非负cos(pitch)。
    cosine_pitch = gravity[..., 1:].norm(dim=-1).clamp_min(1e-6)
    body_z_heading = torch.stack((-gx * gz / cosine_pitch, gy / cosine_pitch, -gz), -1)
    return (physical[..., VELOCITY_HEADING] * body_z_heading).sum(-1)
