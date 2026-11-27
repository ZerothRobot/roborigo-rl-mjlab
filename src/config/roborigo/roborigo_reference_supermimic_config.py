# Copyright (c) 2026-2027 zh
"""内容：声明RoboRigo人形双足的PROOF高程图教师结构、普通地形奖励及SuperMimic训练配方。"""

from dataclasses import dataclass

from agents.supermimic.config import SuperMimicConfig
from src.config.base.base_config import BaseConfig


class RoboRigoReferenceCfg(BaseConfig):
    """PROOF普通地形教师与当前RoboRigo仿真设置。"""

    algorithm = "proof_teacher"

    @dataclass
    class algo(SuperMimicConfig):
        """本机器人的实际训练配方；驱动策略参数在runner.driver中维护。"""

        # ---------- 采集与回放 ----------
        replay_capacity: int = 1000
        collect_steps: float = 2.5  # 每轮平均真实控制步，2／3步交替。
        wm_prioritized_frac: float = 0.25
        wm_archive_frac: float = 0.25
        archive_size: int = 100000
        archive_keep_prob: float = 0.02

        # ---------- 世界模型与想象 ----------
        wm_hidden: tuple[int, ...] = (1024, 1024, 1024)
        wm_window: int = 8
        wm_batch: int = 2048
        wm_updates: int = 5
        imag_batch: int = 2048
        horizon: int = 32
        gamma: float = 0.99
        lam: float = 0.95

        # ---------- 策略与价值网络 ----------
        actor_hidden: tuple[int, ...] = (512, 256, 128)
        critic_hidden: tuple[int, ...] = (512, 256, 128)
        prop_encoder_hidden: tuple[int, ...] = (128, 64)
        height_encoder_hidden: tuple[int, ...] = (64, 32)
        prop_latent_dim: int = 32  # 前三维直接监督当前机身线速度。
        height_latent_dim: int = 32
        velocity_loss_coef: float = 1.0  # 真实同一时刻机身线速度的MSE监督权重。

        # ---------- 优化与排期 ----------
        learning_rate: float = 4e-4
        actor_lr_scale: float = 4.0
        actor_optimizer: str = "muon_adam"
        wm_optimizer: str = "muon_adam"
        muon_weight_decay: float = 0.1
        warmup_iterations: int = 0
        wm_rewarmup_iterations: int = 1500
        critic_warmup_iterations: int = 500
        actor_ramp_iterations: int = 1000
        lr_decay_iterations: int = 30000
        lr_final_frac: float = 0.03
        critic_epochs: int = 5
        critic_minibatches: int = 4
        grad_clip: float = 1.0
        grad_clip_element: float = 0.1

        # ---------- 探索噪声 ----------
        action_noise: float = 0.3
        collect_det_frac: float = 0.25

        # ---------- 编译与回滚 ----------
        compile_imagination: bool = True
        compile_backend: str = "inductor"
        collapse_falls: float = 3.0
        collapse_interval: int = 50

    class env:
        """固定任务协议的维度、环境规模及回合预算。"""

        num_envs = 4096
        num_actions = 21
        scene_extent = 2.0
        seed = 0
        episode_length_s = 20.0
        num_obs_history = 10
        history_size = num_obs_history
        num_observations = 72
        num_obs = num_observations * num_obs_history
        num_privileged_obs = 323  # 5J＋2F＋162高程＋任务记忆40。
        num_critic_obs = 323
        heightmap_dim = 162

    class teacher:
        """普通地形回合级高程latent遮蔽；平地家族保持未遮蔽。"""

        exteroceptive_dropout = 0.4

    class sim:
        """平地和粗糙地形共用的仿真预算；物理步长以秒计。"""

        nconmax = 128
        njmax = 512
        broadphase = "nxn"
        solver = "cg"
        timestep = 0.005
        iterations = 10
        ls_iterations = 20
        ccd_iterations = 50

    class reset:
        """回合重置的位姿与速度扰动；不改变真实课程分配的出生地块。"""

        base_offset = {
            "pose_range": {"x": (-0.3, 0.3), "y": (-0.3, 0.3), "z": (0.005, 0.03),
                           "yaw": (-3.14, 3.14)},
            "velocity_range": {},
        }
        joint_offset = {"position_range": (0.0, 0.0), "velocity_range": (0.0, 0.0)}

    class viewer:
        """RoboRigo跟随相机；距离以米计，角度以度计。"""

        distance = 1.2
        elevation = -10.0
        azimuth = 90.0

    class noise:
        """只扰动新生成的本体帧，历史帧不重复加噪。"""

        add_noise = True
        noise_level = 1.0

        class noise_scales:
            """对称均匀噪声的半幅，单位与对应观测相同。"""

            base_ang_vel = 0.2
            projected_gravity = 0.05
            joint_pos = 0.01
            joint_vel = 1.5

    class runner:
        """本机器人的训练目标、保存节奏与执行预算；命令行可显式覆盖。"""

        max_iterations = 20000
        save_interval = 10000
        log_interval = 1
        metric_interval = 10
        imag_microbatch = 4096
        critic_microbatch = 32768
        wm_compile = True
        fused_adam = True
        cuda_graph = True
        detailed_timing = False
        timing_interval = 1
        replay_history_storage = "frames"
        wm_bf16 = True
        actor_bf16 = True
        critic_bf16 = True
        enable_control_updates = True
        standing_zero_noise = True

        class driver:
            """外部策略在真实采集中代替当前策略行动，只贡献数据而不参与更新。"""

            policy = ""
            expert_policy = ""
            frac = 0.25
            expert_frac = 0.0
            fade_iterations = (1_000_000_000, 1_000_000_000)

    class control:
        """位置执行器对齐 roborigo-description 的电机分组。"""

        stiffness = {"leg": 100.0, "lateral": 80.0, "ankle": 40.0, "arm": 30.0}
        damping = {"leg": 3.0, "lateral": 2.5, "ankle": 1.5, "arm": 1.2}
        effort_limit = {"leg": 25.0, "lateral": 10.0, "ankle": 10.0, "arm": 10.0}
        armature = {"leg": 0.02649, "lateral": 0.0067367, "ankle": 0.0067367, "arm": 0.0067367}
        action_scales = {
            "thigh_pitch": 0.125, "thigh_roll": 0.125, "knee": 0.125,
            "thigh_yaw": 0.0625, "torso": 0.0625, "ankle_pitch": 0.25, "ankle_roll": 0.25,
            "arm": 0.0833333, "elbow": 0.0833333,
        }
        decimation = 4
        soft_joint_pos_limit_factor = 0.9
        delay_min_lag = 0
        delay_max_lag = 8  # 两个控制步，按4倍物理步长折算。
        delay_hold_prob = 0.9
        delay_update_period = 4

    class collision:
        foot_condim = 3
        body_condim = 1
        foot_priority = 1
        foot_friction = (1.0, 5e-3, 5e-4)
        solref = (0.01, 1.0)

    class init_state:
        pos = [0.0, 0.0, 0.3617]
        default_joint = {
            "left_thigh_pitch_joint": -0.1, "right_thigh_pitch_joint": 0.1,
            "left_knee_joint": 0.3, "right_knee_joint": -0.3,
            "left_ankle_pitch_joint": -0.2, "right_ankle_pitch_joint": 0.2,
            "left_arm_pitch_joint": -0.15, "right_arm_pitch_joint": 0.15,
            "left_arm_roll_joint": 0.05, "right_arm_roll_joint": -0.05,
            "left_elbow_pitch_joint": 0.6, "right_elbow_pitch_joint": -0.6,
        }

    class terrain:
        """在同一地形家族上按0.37米站高下调台阶、箱块和斜坡难度。"""

        mode = "flat"
        seed = None
        patch_size_m = (8.0, 8.0)
        core_rows = 6
        num_cols = 20
        outer_flat_width_m = 20.0
        max_init_level = 0
        curriculum = True
        field_resolution_m = 0.02
        field_half_m = 6.5
        field_cache_dir = "logs/heightfields"
        scan_size_m = (1.7, 0.8)
        scan_resolution_m = 0.1
        scan_forward_offset_m = 0.6
        scan_height_offset_m = 0.25

    class domain_randomization:
        """摩擦、编码器偏置与质心随机化；不加入外力push。"""

        enabled = True
        friction_range = (0.3, 1.5)
        spin_friction_range = (1e-4, 2e-2)
        roll_friction_range = (1e-5, 5e-3)
        encoder_bias_range = (-0.015, 0.015)
        com_range = {"x": (-0.012, 0.012), "y": (-0.012, 0.012), "z": (-0.015, 0.015)}

    class commands:
        """按小机体缩放的速度命令空间，保留heading反馈。"""

        reference_steps_per_iteration = 1
        initial_ranges = ((-0.4, 0.4), (-0.2, 0.2), (-0.6, 0.6))
        stages = []
        zero_probability_start = 0.1
        zero_probability_end = 0.1
        zero_probability_iterations = 1
        resampling_time = (4.0, 12.0)
        heading_command = True
        heading_range = (-3.14, 3.14)
        heading_control_stiffness = 0.5
        rel_heading_envs = 1.0
        rel_standing_envs = 0.1
        rel_forward_envs = 0.05

    class reward:
        """PROOF普通地形配方按双足调整为23项，各项乘一次控制周期。"""

        tracking_linear_variance = 0.25
        tracking_angular_variance = 0.25
        fall_angle = 1.3
        fall_softness_deg = 5.0
        base_contact_threshold = 5.0
        command_threshold = 0.1
        stand_still_command_threshold = 0.1
        foot_slip_command_threshold = 0.1
        contact_force_threshold = 1.0
        stumble_ratio = 4.0
        torque_limit_nominal = 25.0  # 腿电机额定25Nm。
        torque_soft_factor = 0.8
        torque_hard_factor = 0.95
        torque_over_soft_scale = 50.0
        torque_over_hard_scale = 25.0
        torque_clip = 50.0
        feet_air_time_threshold = 0.3
        contact_time_variance_clip = 0.5

        class scales:
            track_lin_vel_xy_exp = 1.5
            track_ang_vel_z_exp = 1.0
            lin_vel_z_l2 = -1.0
            ang_vel_xy_l2 = -0.05
            body_orientation_l2 = -0.1
            stand_still = -1.0
            stand_still_joint_vel_l2 = -0.1
            foot_slip = -0.1
            joint_hip_deviation_l2 = -0.2
            joint_deviation_l2 = -2.5e-3
            joint_acc_l2 = -2.5e-7
            joint_torques_l2_soft_limit = -1e-4
            joint_power_l1 = -2e-5
            joint_pos_limits = -10.0
            action_rate_l2 = -0.1
            action_smoothness_l2 = -0.01
            undesired_contacts = -1.0
            feet_air_time = 0.5
            feet_air_time_variance = -0.1
            feet_stumble = -1.0
            feet_slide = -2.5e-2
            is_alive = 0.1
            termination_penalty = -100.0
