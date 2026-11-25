"""MJLab configuration for the RoboRigo trainable full-body asset."""

from dataclasses import replace
from pathlib import Path

import mujoco

from roborigo_rl_mjlab import SRC_PATH
from mjlab.actuator import BuiltinPositionActuatorCfg
from mjlab.entity import EntityArticulationInfoCfg, EntityCfg

from roborigo_description import (
  ACTION_SCALE,
  INITIAL_BASE_POSITION,
  INITIAL_JOINT_POSITIONS,
  get_actuator_group,
  get_gains,
  get_sim_effort_limit,
  get_velocity_limit,
)
from mjlab.utils.spec_config import CollisionCfg

ROBORIGO_XML = SRC_PATH / "assets/robots/roborigo/mjcf/roborigo.xml"
assert ROBORIGO_XML.exists(), ROBORIGO_XML

ROBORIGO_JOINT_NAMES = (
  "left_thigh_pitch_joint", "left_thigh_roll_joint", "left_thigh_yaw_joint",
  "left_knee_joint", "left_ankle_pitch_joint", "left_ankle_roll_joint",
  "right_thigh_pitch_joint", "right_thigh_roll_joint", "right_thigh_yaw_joint",
  "right_knee_joint", "right_ankle_pitch_joint", "right_ankle_roll_joint",
  "torso_joint", "left_arm_pitch_joint", "left_arm_roll_joint",
  "left_arm_yaw_joint", "left_elbow_pitch_joint", "right_arm_pitch_joint",
  "right_arm_roll_joint", "right_arm_yaw_joint", "right_elbow_pitch_joint",
)


def _assert_joint_order_matches_mjcf() -> None:
  """自检：MJCF 的铰链关节顺序应与 ``ROBORIGO_JOINT_NAMES`` 的取值相符。

  这是**本仓库内部**的 fail-fast（本仓库的 MJCF 副本 vs 本仓库的代码常量），
  不涉及与其他仓库的比较。策略动作维度、观测拼接顺序都以该顺序为准；顺序错位
  不会抛任何异常、只会静默训出无效策略，所以这里在**导入期**直接断言
  （只解析 XML，不编译、不加载 mesh，代价极小）。
  """
  spec = mujoco.MjSpec.from_file(str(ROBORIGO_XML))
  hinge_joints = tuple(
    j.name for j in spec.joints if j.type == mujoco.mjtJoint.mjJNT_HINGE
  )
  if hinge_joints != ROBORIGO_JOINT_NAMES:
    raise AssertionError(
      "MJCF 关节顺序与 ROBORIGO_JOINT_NAMES 的取值不符：\n"
      f"  MJCF : {hinge_joints}\n"
      f"  代码 : {ROBORIGO_JOINT_NAMES}\n"
      "（动作维度与观测顺序依赖该顺序）"
    )


_assert_joint_order_matches_mjcf()

ROBORIGO_VELOCITY_LIMITS = {name: get_velocity_limit(name) for name in ROBORIGO_JOINT_NAMES}


def get_assets() -> dict[str, bytes]:
  mesh_dir = (ROBORIGO_XML.parent / "../meshes").resolve()
  return {path.name: path.read_bytes() for path in mesh_dir.iterdir() if path.is_file()}


def get_spec() -> mujoco.MjSpec:
  spec = mujoco.MjSpec.from_file(str(ROBORIGO_XML))
  spec.assets = get_assets()
  return spec


def get_amp_flat_spec() -> mujoco.MjSpec:
  """为平地 AMP 恢复已验证的四点足底碰撞几何。"""
  spec = get_spec()
  # 机身与外观使用当前描述模型，足底接触沿用 AMP 基线的四个球形几何。
  contact_positions = (
    (-0.06770, -0.02000, -0.03287),
    (-0.06770, 0.02000, -0.03287),
    (0.08230, -0.02000, -0.03287),
    (0.08230, 0.02000, -0.03287),
  )
  for side in ("left", "right"):
    body_name = f"{side}_ankle_roll_link"
    geom_prefix = f"{body_name}_collision_"
    body = spec.body(body_name)
    for geom in list(body.geoms):
      if geom.name.startswith(geom_prefix):
        spec.delete(geom)
    for index, position in enumerate(contact_positions):
      body.add_geom(
        name=f"{geom_prefix}{index}",
        type=mujoco.mjtGeom.mjGEOM_SPHERE,
        size=(0.0100, 0.0, 0.0),
        pos=position,
        rgba=(0.4, 0.6, 0.8, 0.35),
        density=0.0,
      )
  return spec


def _actuator_cfg(name: str, patterns: tuple[str, ...]) -> BuiltinPositionActuatorCfg:
  joint = next(
    joint_name for joint_name in ROBORIGO_JOINT_NAMES
    if get_actuator_group(joint_name).name == name
  )
  stiffness, damping = get_gains(joint)
  return BuiltinPositionActuatorCfg(
    target_names_expr=patterns,
    stiffness=stiffness,
    damping=damping,
    effort_limit=get_sim_effort_limit(joint),
    armature=get_actuator_group(joint).armature,
  )


ROBORIGO_ACTUATOR_LEG = _actuator_cfg(
  "leg", (".*_thigh_pitch_joint", ".*_knee_joint")
)
ROBORIGO_ACTUATOR_LATERAL = _actuator_cfg(
  "lateral", (".*_thigh_roll_joint", ".*_thigh_yaw_joint", "torso_joint")
)
ROBORIGO_ACTUATOR_ANKLE = _actuator_cfg(
  "ankle", (".*_ankle_pitch_joint", ".*_ankle_roll_joint")
)
ROBORIGO_ACTUATOR_ARM = _actuator_cfg(
  "arm", (".*_arm_.*_joint", ".*_elbow_pitch_joint")
)

ROBORIGO_HOME_KEYFRAME = EntityCfg.InitialStateCfg(
  pos=tuple(INITIAL_BASE_POSITION),
  joint_pos=dict(INITIAL_JOINT_POSITIONS),
  joint_vel={".*": 0.0},
)

ROBORIGO_COLLISION = CollisionCfg(
  geom_names_expr=(r".*_collision.*",),
  contype=1,
  conaffinity=1,
  condim={r"^(left|right)_ankle_roll_link_collision_.*$": 3, ".*": 1},
  priority=0,
  friction={r"^(left|right)_ankle_roll_link_collision_.*$": (1.0,)},
)

ROBORIGO_ARTICULATION = EntityArticulationInfoCfg(
  actuators=(ROBORIGO_ACTUATOR_LEG, ROBORIGO_ACTUATOR_LATERAL, ROBORIGO_ACTUATOR_ANKLE, ROBORIGO_ACTUATOR_ARM),
  soft_joint_pos_limit_factor=0.90,
)


def get_roborigo_robot_cfg(
  action_delay_range: tuple[int, int] = (0, 0),
) -> EntityCfg:
  """Build the RoboRigo entity cfg, optionally with per-actuator action delay.

  ``action_delay_range`` is in decimated control steps (mirrors the E1
  recipe: training uses ``(0, 2)``, play ``(0, 0)``). It is converted to
  physics-step lags on each actuator configuration (control = 4 physics steps
  at decimation 4), so ``(0, 2)`` means 0-40 ms of randomized latency.
  """
  low, high = action_delay_range
  assert 0 <= low <= high, action_delay_range
  articulation = ROBORIGO_ARTICULATION
  if high > 0:
    delayed_actuators = tuple(
      replace(
        actuator,
        delay_min_lag=low * 4,
        delay_max_lag=high * 4,
        delay_hold_prob=0.9,
        delay_update_period=4,
      )
      for actuator in ROBORIGO_ARTICULATION.actuators
    )
    articulation = EntityArticulationInfoCfg(
      actuators=delayed_actuators,
      soft_joint_pos_limit_factor=ROBORIGO_ARTICULATION.soft_joint_pos_limit_factor,
    )
  return EntityCfg(
    init_state=ROBORIGO_HOME_KEYFRAME,
    collisions=(ROBORIGO_COLLISION,),
    spec_fn=get_spec,
    articulation=articulation,
  )


ROBORIGO_ACTION_SCALE: dict[str, float] = ACTION_SCALE

