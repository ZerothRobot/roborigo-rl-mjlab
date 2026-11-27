# Copyright (c) 2026-2027 zh
"""内容：从RoboRigo任务快照派生PROOF三输入教师的部署坐标、观测与控制语义。"""

from ..mdp.state_spec import ACTION_DIM
from src.assets.robots.roborigo.roborigo_reference import JOINT_NAMES


def _action_scale(cfg, name: str) -> float:
    """按关节名选择描述文件中的动作尺度。"""
    scales = cfg.control.action_scales
    if name.endswith("thigh_pitch_joint"):
        return scales["thigh_pitch"]
    if name.endswith("thigh_roll_joint"):
        return scales["thigh_roll"]
    if name.endswith("knee_joint"):
        return scales["knee"]
    if name.endswith("thigh_yaw_joint"):
        return scales["thigh_yaw"]
    if name == "torso_joint":
        return scales["torso"]
    if name.endswith("ankle_pitch_joint"):
        return scales["ankle_pitch"]
    if name.endswith("ankle_roll_joint"):
        return scales["ankle_roll"]
    if name.endswith("elbow_pitch_joint"):
        return scales["elbow"]
    return scales["arm"]


def deployment_metadata(cfg, *, algorithm) -> dict:
    """从任务配置生成离线部署所需的观测、地图及动作定义。"""
    scan = cfg.terrain.scan_size_m
    resolution = cfg.terrain.scan_resolution_m
    heightmap_shape = [int(round(scan[1] / resolution)) + 1, int(round(scan[0] / resolution)) + 1]
    return {
        "algorithm": "supermimic_proof_teacher",
        "inference_action": "deterministic_mean",
        "observation_dim": cfg.env.num_observations, "history_length": cfg.env.num_obs_history,
        "observation_layout": [
            {"name": "base_angular_velocity_body", "width": 3},
            {"name": "projected_gravity_body", "width": 3},
            {"name": "velocity_command_body_xy_body_yaw", "width": 3},
            {"name": "joint_position_offset_with_encoder_bias", "width": ACTION_DIM},
            {"name": "joint_velocity", "width": ACTION_DIM},
            {"name": "previous_unscaled_action", "width": ACTION_DIM},
        ],
        "joint_names": list(JOINT_NAMES), "action_joint_names": list(JOINT_NAMES),
        "default_joint_positions": [float(cfg.init_state.default_joint.get(name, 0.0)) for name in JOINT_NAMES],
        "action_scales": [_action_scale(cfg, name) for name in JOINT_NAMES],
        "joint_target_formula": "default_joint_positions + actions * action_scales",
        "joint_target_coordinate": "encoder",
        "simulation_physical_target_formula": "default_joint_positions + actions * action_scales - encoder_bias",
        "control_dt_seconds": float(cfg.sim.timestep * cfg.control.decimation),
        "command_frame": "body_xy_body_yaw",
        "observation_semantics": "proprioceptive_history_current_heightmap_episode_mask",
        "heightmap": {"shape": heightmap_shape, "flatten_order": "y_outer_x_inner", "alignment": "base_yaw",
                      "size_m": list(scan), "resolution_m": resolution,
                      "forward_offset_m": cfg.terrain.scan_forward_offset_m,
                      "height_offset_m": cfg.terrain.scan_height_offset_m,
                      "formula": "clip(base_z - terrain_z - height_offset_m, -10, 10)", "noise": "none"},
        "exteroceptive_mask": {"shape": [None, 1], "values": [0, 1], "sample": "episode_reset",
                               "drop_probability": cfg.teacher.exteroceptive_dropout,
                               "flat_family_mask": 1, "stage": "multiply_height_latent_after_tanh"},
        "actor_input_dim": algorithm.prop_latent_dim + cfg.env.num_observations + algorithm.height_latent_dim,
        "actor_input_order": "proprioceptive_latent_normalized_current_frame_masked_height_latent",
        "velocity_estimation": {"dimension": 3, "latent_columns": [0, 1, 2], "frame": "body",
                                "time": "current", "units": "m/s", "components": ["vx", "vy", "vz"],
                                "supervision": "same_time_real_state_mse"},
        "reference": "roborigo-description 2026-11-07 URDF/MJCF（21 关节，9.5475 kg）",
    }
