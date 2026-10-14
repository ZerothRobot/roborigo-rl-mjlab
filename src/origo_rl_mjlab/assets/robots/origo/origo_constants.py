"""MJLab configuration for the Origo trainable full-body asset."""

from copy import deepcopy
from pathlib import Path

import mujoco

from origo_rl_mjlab import SRC_PATH
from mjlab.actuator import BuiltinPositionActuatorCfg, DelayedActuatorCfg
from mjlab.entity import EntityArticulationInfoCfg, EntityCfg
from mjlab.utils.os import update_assets
from mjlab.utils.spec_config import CollisionCfg

ORIGO_XML = SRC_PATH / "assets/robots/origo/mjcf/origo.xml"
assert ORIGO_XML.exists(), ORIGO_XML

ORIGO_JOINT_NAMES = (
  "left_thigh_pitch_joint", "left_thigh_roll_joint", "left_thigh_yaw_joint",
  "left_knee_joint", "left_ankle_pitch_joint", "left_ankle_roll_joint",
  "right_thigh_pitch_joint", "right_thigh_roll_joint", "right_thigh_yaw_joint",
  "right_knee_joint", "right_ankle_pitch_joint", "right_ankle_roll_joint",
  "torso_joint", "left_arm_pitch_joint", "left_arm_roll_joint",
  "left_arm_yaw_joint", "left_elbow_pitch_joint", "right_arm_pitch_joint",
  "right_arm_roll_joint", "right_arm_yaw_joint", "right_elbow_pitch_joint",
)


def _assert_joint_order_matches_mjcf() -> None:
  """自检：MJCF 的铰链关节顺序应与 ``ORIGO_JOINT_NAMES`` 的取值相符。

  这是**本仓库内部**的 fail-fast（本仓库的 MJCF 副本 vs 本仓库的代码常量），
  不涉及与其他仓库的比较。策略动作维度、观测拼接顺序都以该顺序为准；顺序错位
  不会抛任何异常、只会静默训出无效策略，所以这里在**导入期**直接断言
  （只解析 XML，不编译、不加载 mesh，代价极小）。
  """
  spec = mujoco.MjSpec.from_file(str(ORIGO_XML))
  hinge_joints = tuple(
    j.name for j in spec.joints if j.type == mujoco.mjtJoint.mjJNT_HINGE
  )
  if hinge_joints != ORIGO_JOINT_NAMES:
    raise AssertionError(
      "MJCF 关节顺序与 ORIGO_JOINT_NAMES 的取值不符：\n"
      f"  MJCF : {hinge_joints}\n"
      f"  代码 : {ORIGO_JOINT_NAMES}\n"
      "（动作维度与观测顺序依赖该顺序）"
    )


_assert_joint_order_matches_mjcf()


def get_assets(meshdir: str) -> dict[str, bytes]:
  assets: dict[str, bytes] = {}
  update_assets(assets, ORIGO_XML.parent / "../meshes", meshdir)
  return assets


def get_spec() -> mujoco.MjSpec:
  spec = mujoco.MjSpec.from_file(str(ORIGO_XML))
  spec.assets = get_assets(spec.meshdir)
  return spec


ORIGO_ACTUATOR_LEG = BuiltinPositionActuatorCfg(
  target_names_expr=(".*_thigh_pitch_joint", ".*_knee_joint"),
  stiffness=100.0, damping=3.0, effort_limit=50.0, armature=0.02649,
)
ORIGO_ACTUATOR_LATERAL = BuiltinPositionActuatorCfg(
  target_names_expr=(".*_thigh_roll_joint", ".*_thigh_yaw_joint", "torso_joint"),
  stiffness=80.0, damping=2.5, effort_limit=20.0, armature=0.0067367,
)
ORIGO_ACTUATOR_ANKLE = BuiltinPositionActuatorCfg(
  target_names_expr=(".*_ankle_pitch_joint", ".*_ankle_roll_joint"),
  stiffness=40.0, damping=1.5, effort_limit=40.0, armature=0.0067367,
)
ORIGO_ACTUATOR_ARM = BuiltinPositionActuatorCfg(
  target_names_expr=(".*_arm_.*_joint", ".*_elbow_pitch_joint"),
  stiffness=30.0, damping=1.2, effort_limit=10.0, armature=0.0067367,
)

ORIGO_HOME_KEYFRAME = EntityCfg.InitialStateCfg(
  pos=(0.0, 0.0, 0.40),
  joint_pos={
    "left_thigh_pitch_joint": -0.10,
    "right_thigh_pitch_joint": 0.10,
    "left_knee_joint": 0.30,
    "right_knee_joint": -0.30,
    "left_ankle_pitch_joint": -0.20,
    "right_ankle_pitch_joint": 0.20,
    "left_arm_pitch_joint": -0.15,
    "right_arm_pitch_joint": 0.15,
    "left_arm_roll_joint": 0.05,
    "right_arm_roll_joint": -0.05,
    "left_elbow_pitch_joint": 0.60,
    "right_elbow_pitch_joint": -0.60,
  },
  joint_vel={".*": 0.0},
)

ORIGO_COLLISION = CollisionCfg(
  geom_names_expr=(r".*_collision.*",),
  condim={r"^(left|right)_ankle_roll_link_collision_.*$": 3, ".*_collision.*": 1},
  friction={r"^(left|right)_ankle_roll_link_collision_.*$": (1.0,)},
)

ORIGO_ARTICULATION = EntityArticulationInfoCfg(
  actuators=(ORIGO_ACTUATOR_LEG, ORIGO_ACTUATOR_LATERAL, ORIGO_ACTUATOR_ANKLE, ORIGO_ACTUATOR_ARM),
  soft_joint_pos_limit_factor=0.90,
)


def get_origo_robot_cfg(
  action_delay_range: tuple[int, int] = (0, 0),
) -> EntityCfg:
  """Build the Origo entity cfg, optionally with per-actuator action delay.

  ``action_delay_range`` is in decimated control steps (mirrors the E1
  recipe: training uses ``(0, 2)``, play ``(0, 0)``). It is converted to
  physics-step lags for ``DelayedActuatorCfg`` (control = 4 physics steps at
  decimation 4), so ``(0, 2)`` means 0-40 ms of randomized latency.
  """
  low, high = action_delay_range
  assert 0 <= low <= high, action_delay_range
  articulation = ORIGO_ARTICULATION
  if high > 0:
    wrapped = tuple(
      DelayedActuatorCfg(
        base_cfg=actuator,
        delay_min_lag=low * 4,
        delay_max_lag=high * 4,
        delay_hold_prob=0.9,
        delay_update_period=4,
      )
      for actuator in ORIGO_ARTICULATION.actuators
    )
    articulation = EntityArticulationInfoCfg(
      actuators=wrapped,
      soft_joint_pos_limit_factor=ORIGO_ARTICULATION.soft_joint_pos_limit_factor,
    )
  return EntityCfg(
    init_state=ORIGO_HOME_KEYFRAME,
    collisions=(ORIGO_COLLISION,),
    spec_fn=get_spec,
    articulation=articulation,
  )


ORIGO_ACTION_SCALE: dict[str, float] = {}
for actuator in ORIGO_ARTICULATION.actuators:
  assert isinstance(actuator, BuiltinPositionActuatorCfg)
  assert actuator.effort_limit is not None
  for pattern in actuator.target_names_expr:
    if pattern == ".*_thigh_pitch_joint" or pattern == ".*_knee_joint":
      value = 0.125
    elif pattern in (".*_thigh_roll_joint", ".*_thigh_yaw_joint", "torso_joint"):
      value = 0.0625
    elif pattern in (".*_ankle_pitch_joint", ".*_ankle_roll_joint"):
      value = 0.25
    else:
      value = 1.0 / 12.0
    ORIGO_ACTION_SCALE[pattern] = value

