# Copyright (c) 2026-2027 zh
"""
内容：
    装配RoboRigo人形双足SuperMimic基础物理环境，具体地形模式由config/env_cfgs.py选择。
"""

from copy import deepcopy

from mjlab.envs import ManagerBasedRlEnvCfg
from mjlab.envs import mdp as envs_mdp
from mjlab.envs.mdp.actions import JointPositionActionCfg
from mjlab.managers import SceneEntityCfg, TerminationTermCfg
from mjlab.managers.event_manager import EventTermCfg
from mjlab.scene import SceneCfg
from mjlab.sensor import ContactMatch, ContactSensorCfg
from mjlab.sim import MujocoCfg, SimulationCfg
from mjlab.viewer import ViewerConfig

from src.assets.robots.roborigo.roborigo_reference import get_roborigo_robot_cfg
from src.config.roborigo.roborigo_reference_supermimic_config import RoboRigoReferenceCfg

from .mdp.state_spec import FOOT_NAMES
from .mdp.terrains import TerrainMap


def make_roborigo_supermimic_env_cfg(
    cfg: RoboRigoReferenceCfg | None = None, *, terrain_map: TerrainMap | None = None,
) -> ManagerBasedRlEnvCfg:
    """返回可直接构造MjLab环境的配置，不复用任何PPO任务内部实现。"""
    cfg = deepcopy(cfg) if cfg is not None else RoboRigoReferenceCfg()
    terrain_map = terrain_map if terrain_map is not None else TerrainMap(cfg.terrain)

    # ---------- 场景 ----------

    feet = tuple(f"{leg}_ankle_roll_link_collision_0" for leg in FOOT_NAMES)
    sensors = (
        ContactSensorCfg(
            name="feet_ground_contact", primary=ContactMatch(mode="geom", pattern=feet, entity="robot"),
            secondary=ContactMatch(mode="body", pattern="terrain"), fields=("found", "force"),
            reduce="netforce", num_slots=1, track_air_time=True, history_length=3,
        ),
        ContactSensorCfg(
            name="knee_ground_contact",
            primary=ContactMatch(mode="geom", pattern=r"^(left|right)_knee_link_collision_0$", entity="robot"),
            secondary=ContactMatch(mode="body", pattern="terrain"),
            fields=("force",), reduce="netforce", num_slots=1, history_length=3,
        ),
        ContactSensorCfg(
            name="base_ground_contact", primary=ContactMatch(mode="body", pattern="base_link", entity="robot"),
            secondary=ContactMatch(mode="body", pattern="terrain"),
            fields=("force",), reduce="netforce", num_slots=1, history_length=3,
        ),
    )
    scene = SceneCfg(
        entities={"robot": get_roborigo_robot_cfg(cfg)},
        terrain=terrain_map.entity_cfg(),
        sensors=sensors,
        num_envs=cfg.env.num_envs,
        extent=cfg.env.scene_extent,
    )

    # ---------- 动作 ----------

    action_scales = {pattern: value for pattern, value in (
        (r".*_thigh_pitch_joint$", cfg.control.action_scales["thigh_pitch"]),
        (r".*_thigh_roll_joint$", cfg.control.action_scales["thigh_roll"]),
        (r".*_knee_joint$", cfg.control.action_scales["knee"]),
        (r".*_thigh_yaw_joint$", cfg.control.action_scales["thigh_yaw"]),
        (r"torso_joint$", cfg.control.action_scales["torso"]),
        (r".*_ankle_pitch_joint$", cfg.control.action_scales["ankle_pitch"]),
        (r".*_ankle_roll_joint$", cfg.control.action_scales["ankle_roll"]),
        (r".*_arm_.*_joint$", cfg.control.action_scales["arm"]),
        (r".*_elbow_pitch_joint$", cfg.control.action_scales["elbow"]),
    )}
    actions = {
        "joint_pos": JointPositionActionCfg(
            entity_name="robot",
            actuator_names=(".*",),
            use_default_offset=True,
            scale=action_scales,
        ),
    }

    # ---------- 重置事件 ----------

    # 只使用MjLab环境层的通用重置原语；任务课程与记忆重置由adapter协调。
    events = {
        "reset_root": EventTermCfg(
            func=envs_mdp.reset_root_state_uniform,
            mode="reset",
            params=deepcopy(cfg.reset.base_offset),
        ),
        "reset_joints": EventTermCfg(
            func=envs_mdp.reset_joints_by_offset,
            mode="reset",
            params={
                "asset_cfg": SceneEntityCfg("robot", joint_names=(".*",)),
                "position_range": tuple(cfg.reset.joint_offset["position_range"]),
                "velocity_range": tuple(cfg.reset.joint_offset["velocity_range"]),
            },
        ),
    }
    if cfg.domain_randomization.enabled:
        domain = cfg.domain_randomization
        for name, axis, distribution, bounds in (
            ("slide", 0, "uniform", domain.friction_range),
            ("spin", 1, "log_uniform", domain.spin_friction_range),
            ("roll", 2, "log_uniform", domain.roll_friction_range),
        ):
            events[f"foot_friction_{name}"] = EventTermCfg(func=envs_mdp.dr.geom_friction, mode="startup", params={
                "asset_cfg": SceneEntityCfg("robot", geom_names=feet), "operation": "abs",
                "distribution": distribution, "ranges": tuple(bounds), "axes": [axis], "shared_random": True,
            })
        events.update({
            "encoder_bias": EventTermCfg(func=envs_mdp.dr.encoder_bias, mode="startup", params={
                "asset_cfg": SceneEntityCfg("robot"), "bias_range": tuple(domain.encoder_bias_range),
            }),
            "base_com": EventTermCfg(func=envs_mdp.dr.body_com_offset, mode="startup", params={
                "asset_cfg": SceneEntityCfg("robot", body_names=("base_link",)), "operation": "add",
                "ranges": {axis: tuple(domain.com_range[name]) for axis, name in enumerate(("x", "y", "z"))},
            }),
        })

    # ---------- 终止与任务逻辑边界 ----------

    # 原生环境只判定超时；跌倒等失败由任务模型在reset前统一计算。
    terminations = {"time_out": TerminationTermCfg(func=envs_mdp.time_out, time_out=True)}
    # 命令、奖励与课程使用本任务TaskModel和adapter，真实／想象共用同一套实现。
    # 保持这些manager为空，防止原生环境重复推进任务或使用另一套奖励。
    commands = {}
    rewards = {}
    curriculum = {}
    metrics = {}

    # ---------- 仿真与视图 ----------

    sim = SimulationCfg(
        nconmax=cfg.sim.nconmax,
        njmax=cfg.sim.njmax,
        broadphase=cfg.sim.broadphase,
        mujoco=MujocoCfg(
            timestep=cfg.sim.timestep,
            solver=cfg.sim.solver,
            iterations=cfg.sim.iterations,
            ls_iterations=cfg.sim.ls_iterations,
            ccd_iterations=cfg.sim.ccd_iterations,
            impratio=1.0,
            cone="pyramidal",
        ),
    )
    viewer = ViewerConfig(
        origin_type=ViewerConfig.OriginType.ASSET_BODY,
        entity_name="robot",
        body_name="base_link",
        distance=cfg.viewer.distance,
        elevation=cfg.viewer.elevation,
        azimuth=cfg.viewer.azimuth,
    )

    # ---------- 组装 ----------

    return ManagerBasedRlEnvCfg(
        scene=scene,
        # adapter在真实步进后提取任务状态；本体、特权观测和历史只有任务模型一处定义。
        observations={},
        actions=actions,
        events=events,
        commands=commands,
        rewards=rewards,
        curriculum=curriculum,
        metrics=metrics,
        terminations=terminations,
        auto_reset=False,
        decimation=cfg.control.decimation,
        episode_length_s=cfg.env.episode_length_s,
        seed=cfg.env.seed,
        sim=sim,
        viewer=viewer,
    )
