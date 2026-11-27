# Copyright (c) 2026-2027 zh
"""
内容：
    按 roborigo-description 的 MJCF 装配 RoboRigo 人形资产、足端 site、位置执行器与碰撞规则。
"""

from pathlib import Path

import mujoco
from mjlab.actuator import BuiltinPositionActuatorCfg
from mjlab.entity import EntityArticulationInfoCfg, EntityCfg
from mjlab.utils.spec_config import CollisionCfg

from src import SRC_PATH


ROBORIGO_XML: Path = SRC_PATH / "assets" / "robots" / "roborigo" / "mjcf" / "roborigo.xml"
assert ROBORIGO_XML.exists()

# MJCF 铰链顺序，动作、观测与状态都以该顺序为准。
JOINT_NAMES = (
    "left_thigh_pitch_joint", "left_thigh_roll_joint", "left_thigh_yaw_joint",
    "left_knee_joint", "left_ankle_pitch_joint", "left_ankle_roll_joint",
    "right_thigh_pitch_joint", "right_thigh_roll_joint", "right_thigh_yaw_joint",
    "right_knee_joint", "right_ankle_pitch_joint", "right_ankle_roll_joint",
    "torso_joint", "left_arm_pitch_joint", "left_arm_roll_joint",
    "left_arm_yaw_joint", "left_elbow_pitch_joint", "right_arm_pitch_joint",
    "right_arm_roll_joint", "right_arm_yaw_joint", "right_elbow_pitch_joint",
)
LEG_JOINT_NAMES = tuple(name for name in JOINT_NAMES if name.endswith(
    ("thigh_pitch_joint", "thigh_roll_joint", "thigh_yaw_joint", "knee_joint", "ankle_pitch_joint", "ankle_roll_joint")))
FOOT_NAMES = ("left_foot", "right_foot")
FOOT_SITE_PARENT = ("left_ankle_roll_link", "right_ankle_roll_link")
SOLE_OFFSET_M = -0.0329
# CAD 相邻刚体的网格在关节处互相嵌套，隔一个关节的刚体对不参与自碰撞。
EXCLUDED_PAIRS = tuple(
    (f"{side}_{first}", f"{side}_{second}")
    for side in ("left", "right")
    for first, second in (
        ("thigh_pitch_link", "thigh_yaw_link"),
        ("thigh_roll_link", "knee_link"),
        ("thigh_yaw_link", "ankle_pitch_link"),
        ("knee_link", "ankle_roll_link"),
    )
) + tuple(
    (f"{side}_{first}", f"{side}_{second}")
    for side in ("left", "right")
    for first, second in (
        ("arm_pitch_link", "arm_yaw_link"),
        ("arm_roll_link", "elbow_pitch_link"),
    )
)


def _assert_joint_order_matches_mjcf() -> None:
    """动作与观测顺序依赖 MJCF 铰链顺序，导入期直接核对。"""
    spec = mujoco.MjSpec.from_file(str(ROBORIGO_XML))
    hinges = tuple(joint.name for joint in spec.joints if joint.type == mujoco.mjtJoint.mjJNT_HINGE)
    if hinges != JOINT_NAMES:
        raise AssertionError(f"MJCF hinge order mismatch:\n MJCF: {hinges}\n code: {JOINT_NAMES}")


_assert_joint_order_matches_mjcf()


def get_spec() -> mujoco.MjSpec:
    """读取项目内 MJCF，移除描述文件自带的力矩电机并追加足端 site。"""
    spec = mujoco.MjSpec.from_file(str(ROBORIGO_XML))
    for actuator in list(spec.actuators):
        spec.delete(actuator)
    for body1, body2 in EXCLUDED_PAIRS:
        spec.add_exclude(bodyname1=body1, bodyname2=body2)
    for parent, name in zip(FOOT_SITE_PARENT, FOOT_NAMES, strict=True):
        spec.body(parent).add_site(name=name, pos=(0.0, 0.0, SOLE_OFFSET_M), type=mujoco.mjtGeom.mjGEOM_SPHERE,
                                   size=(0.01, 0.0, 0.0))
    return spec


# ---------- 执行器与碰撞 ----------

def _actuator_cfg(control_cfg, group: str, patterns: tuple[str, ...]) -> BuiltinPositionActuatorCfg:
    """按描述文件的电机分组创建位置执行器。"""
    return BuiltinPositionActuatorCfg(
        target_names_expr=patterns,
        stiffness=control_cfg.stiffness[group],
        damping=control_cfg.damping[group],
        effort_limit=control_cfg.effort_limit[group],
        armature=control_cfg.armature[group],
        delay_min_lag=control_cfg.delay_min_lag,
        delay_max_lag=control_cfg.delay_max_lag,
        delay_hold_prob=control_cfg.delay_hold_prob,
        delay_update_period=control_cfg.delay_update_period,
    )


def _make_collision_cfg(collision_cfg) -> CollisionCfg:
    """启用全部碰撞几何，足底使用三个接触维度与独立摩擦。"""
    foot_regex = r"^(left|right)_ankle_roll_link_collision_0$"
    collision_regex = r".*_collision_\d+$"
    return CollisionCfg(
        geom_names_expr=(collision_regex,),
        condim={foot_regex: collision_cfg.foot_condim, collision_regex: collision_cfg.body_condim},
        priority={foot_regex: collision_cfg.foot_priority, ".*": 0},
        friction={foot_regex: tuple(collision_cfg.foot_friction)},
        solref=tuple(collision_cfg.solref),
        contype=1,
        conaffinity=1,
    )


def get_roborigo_robot_cfg(cfg) -> EntityCfg:
    """从本次配置创建 RoboRigo 资产，返回值与输入及其他调用互相独立。"""
    groups = (
        ("leg", (r".*_thigh_pitch_joint$", r".*_thigh_roll_joint$", r".*_knee_joint$")),
        ("lateral", (r".*_thigh_yaw_joint$", "torso_joint")),
        ("ankle", (r".*_ankle_pitch_joint$", r".*_ankle_roll_joint$")),
        ("arm", (r".*_arm_.*_joint$", r".*_elbow_pitch_joint$")),
    )
    return EntityCfg(
        init_state=EntityCfg.InitialStateCfg(
            pos=tuple(cfg.init_state.pos),
            joint_pos=dict(cfg.init_state.default_joint),
            joint_vel={".*": 0.0},
        ),
        collisions=(_make_collision_cfg(cfg.collision),),
        spec_fn=get_spec,
        articulation=EntityArticulationInfoCfg(
            actuators=tuple(_actuator_cfg(cfg.control, name, patterns) for name, patterns in groups),
            soft_joint_pos_limit_factor=cfg.control.soft_joint_pos_limit_factor,
        ),
    )
