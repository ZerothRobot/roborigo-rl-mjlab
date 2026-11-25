"""RoboRigo omnidirectional AMP locomotion configuration.

The AMP algorithm and env recipe are shared (ported from DroidUpE1_mjlab);
robot-dependent dimensions and names live here. RoboRigo has 21 actions and the
motion files contain 22 robot bodies (the MuJoCo ``world`` body is excluded).
"""

from __future__ import annotations

from dataclasses import replace

from mjlab.envs import ManagerBasedRlEnvCfg
from mjlab.sensor import ContactMatch, ContactSensorCfg
from mjlab.managers.event_manager import EventTermCfg
from mjlab.managers.reward_manager import RewardTermCfg
from mjlab.managers.scene_entity_config import SceneEntityCfg

from roborigo_rl_mjlab import SRC_PATH
from roborigo_rl_mjlab.assets.robots.roborigo.roborigo_constants import (
  ROBORIGO_ACTION_SCALE,
  get_amp_flat_spec,
  get_roborigo_robot_cfg,
)
from roborigo_rl_mjlab.tasks.amp_loco import mdp
from roborigo_rl_mjlab.tasks.amp_loco.amp_env_cfg import make_amp_env_cfg


# Omnidirectional AMP expert data (stand / walk / run / side / turn).
# 14 clips re-exported from E1 through the current RoboRigo retarget pipeline;
# each file keeps its source FPS (50 / 60 / 100 Hz).
MOTION_DIR = SRC_PATH / "assets" / "motions" / "roborigo" / "amp_runner"
# Fall-and-get-up expert data. RoboRigo-native clips only; the six Edu3 clips that
# previously lived here are archived under assets/motions/edu3_legacy/.
RECOVERY_DIR = SRC_PATH / "assets" / "motions" / "roborigo" / "amp_recovery_roborigo_20261023"
ROBORIGO_AMP_TRAIN_NUM_ENVS = 4096
ROBORIGO_AMP_PLAY_NUM_ENVS = 1

# Same useful subset as the existing RoboRigo tracking task. This is deliberately
# not the G1 list: RoboRigo has different links, proportions, and 21 actions.
ROBORIGO_AMP_BODY_NAMES = (
  "base_link",
  "left_thigh_roll_link", "left_knee_link", "left_ankle_roll_link",
  "right_thigh_roll_link", "right_knee_link", "right_ankle_roll_link",
  "torso_link",
  "left_arm_roll_link", "left_elbow_pitch_link",
  "right_arm_roll_link", "right_elbow_pitch_link",
)
ROBORIGO_AMP_ANCHOR = "torso_link"


def _set_body_terms(cfg: ManagerBasedRlEnvCfg) -> None:
  """Bind body-relative observations to RoboRigo's actual MJCF bodies."""
  for group_name in ("critic", "amp"):
    terms = cfg.observations[group_name].terms
    terms["body_pos_b"].params["anchor_cfg"].body_names = (ROBORIGO_AMP_ANCHOR,)
    terms["body_pos_b"].params["body_cfg"].body_names = ROBORIGO_AMP_BODY_NAMES
    terms["body_ori_b"].params["anchor_cfg"].body_names = (ROBORIGO_AMP_ANCHOR,)
    terms["body_ori_b"].params["body_cfg"].body_names = ROBORIGO_AMP_BODY_NAMES
    if group_name == "amp":
      terms["body_lin_vel_b"].params["anchor_cfg"].body_names = (ROBORIGO_AMP_ANCHOR,)
      terms["body_lin_vel_b"].params["body_cfg"].body_names = ROBORIGO_AMP_BODY_NAMES
      terms["body_ang_vel_b"].params["anchor_cfg"].body_names = (ROBORIGO_AMP_ANCHOR,)
      terms["body_ang_vel_b"].params["body_cfg"].body_names = ROBORIGO_AMP_BODY_NAMES


def roborigo_amp_flat_env_cfg(
  play: bool = False, *, use_flat_contact_model: bool = True
) -> ManagerBasedRlEnvCfg:
  """Create the flat-ground RoboRigo omnidirectional AMP task."""
  cfg = make_amp_env_cfg()

  # 0-2 control-step action latency in training (matches the E1 recipe);
  # deterministic actuators for play.
  cfg.scene.entities = {
    "robot": get_roborigo_robot_cfg(action_delay_range=(0, 0) if play else (0, 2))
  }
  if use_flat_contact_model:
    robot = cfg.scene.entities["robot"]
    robot.spec_fn = get_amp_flat_spec
    # 机器人之间不生成接触，地面仍可通过 contype=1 与机器人接触。
    robot.collisions = tuple(
      replace(collision, contype=0, conaffinity=1) for collision in robot.collisions
    )
    cfg.scene.sensors = tuple(sensor for sensor in cfg.scene.sensors if sensor.name != "self_collision")
    del cfg.rewards["self_collisions"]
  cfg.viewer.body_name = ROBORIGO_AMP_ANCHOR
  cfg.viewer.distance = 1.8
  cfg.viewer.elevation = -10.0

  action = cfg.actions["joint_pos"]
  action.scale = ROBORIGO_ACTION_SCALE

  _set_body_terms(cfg)

  if play:
    cfg.scene.num_envs = ROBORIGO_AMP_PLAY_NUM_ENVS
    cfg.episode_length_s = int(1e9)
    cfg.observations["actor"].enable_corruption = False
    # Keep the reset-mode events (they place the robot at the home pose on
    # every reset — the compiled spec spawns at z=0); drop only the
    # startup/interval domain-randomization events.
    reset_event_keys = ("reset_base", "reset_robot_joints")
    reset_events = {k: cfg.events[k] for k in reset_event_keys if k in cfg.events}
    cfg.events.clear()
    cfg.events.update(reset_events)
    cfg.curriculum = {}
  else:
    # Persist the production training size used by the validated run.  The
    # command line can still override this for smoke tests or another GPU.
    cfg.scene.num_envs = ROBORIGO_AMP_TRAIN_NUM_ENVS

  return cfg


def roborigo_amp_recovery_env_cfg(play: bool = False) -> ManagerBasedRlEnvCfg:
  """Unified walk/run + fall-recovery RoboRigo AMP task (AMP_mjlab recipe).

  Differences from the plain flat task:
  - Resets come from motion frames instead of the default spawn; a fraction
    of envs ("delay envs") get their termination suppressed for a recovery
    window and are reset from get-up frames, so they continuously practice
    standing up from arbitrary fallen states.
  - Velocity-tracking rewards are masked inside the recovery window (the
    fallen robot cannot track commands); the AMP style reward stays on and
    becomes the primary get-up learning signal via the "getup" label.
  """
  cfg = roborigo_amp_flat_env_cfg(play=False, use_flat_contact_model=False)

  cfg.scene.sensors = tuple(cfg.scene.sensors) + (ContactSensorCfg(
    name="recovery_nonfoot_contact",
    primary=ContactMatch(mode="body", pattern=r"^(?!(?:left|right)_ankle_roll_link$).*", entity="robot"),
    secondary=ContactMatch(mode="body", pattern="terrain"),
    fields=("found", "force"), reduce="netforce", num_slots=1,
  ),)

  # Motion-driven resets + delayed termination. 40% of envs practice
  # recovery with a 500-step (10 s @ 50 Hz) bounded window.
  # The delayed terminations (illegal_contact on
  # knee/arm/torso, base_height) are exactly the get-up contacts, so the
  # window is what makes reaching those states survivable.
  cfg.events["init_motion_loader"] = EventTermCfg(
    func=mdp.init_motion_loader,
    mode="startup",
    params={
      "motion_dir": str(MOTION_DIR),
      "recovery_dir": str(RECOVERY_DIR),
      "delay_reset_env_ratio": 0.4,
      # 500 steps (10 s @ 50 Hz): the slowest expert get-up (fallAndGetUp_6,
      # deepest fall) takes 8.0 s. The original 250-step (5 s) window clipped
      # even expert trajectories — the model_4600 eval showed 0/61 stand-ups
      # with windows exhausting at the cap.
      "max_delay_steps": 500,
      # Normal envs spawn from near-static frames only (< 0.5 m/s): a
      # from-scratch policy dies instantly from mid-stride spawns (the first
      # v1 run collapsed to 29-step episodes vs 967 in the walk-only baseline
      # at iter 650). Delay-env recovery frames stay unfiltered.
      "reset_frame_max_speed": 0.5,
      # Recovery engages only after locomotion is established: the delay
      # trio (recovery spawns + suppression window + reward masking) from
      # iteration 0 pollutes the PPO batch so badly that locomotion never
      # emerges (v1/v2; probe A without delay tracked the baseline).
      # 2000 iters x 24 steps/env — aligned with the style-anneal start in
      # rl_cfg, so get-up learning begins exactly when the style signal does.
      "delay_warmup_env_steps": 2000 * 24,
      "recovery_motion_penalty_scale": 0.0,
      # RoboRigo get-up clips start from a fall and end standing. Sampling the
      # final standing tail as a recovery reset teaches nothing, so keep only
      # frames below the standing root height (RoboRigo home root z ~= 0.36 m).
      "recovery_frame_max_height": 0.30,
    },
  )
  cfg.events["reset_from_motion"] = EventTermCfg(
    func=mdp.reset_from_motion_data,
    mode="reset",
    params={
      "motion_dir": str(MOTION_DIR),
      "asset_cfg": SceneEntityCfg("robot", joint_names=(".*",)),
    },
  )
  del cfg.events["reset_base"]
  del cfg.events["reset_robot_joints"]

  # Fallen envs cannot track velocity commands; masking the tracking terms
  # inside the recovery window stops them from fighting the get-up behavior.
  # DelayAwareRewardManager also removes motion costs during recovery;
  # joint-limit, self-collision and failure penalties remain active.
  for key in ("track_lin_vel_xy", "track_ang_vel_z"):
    cfg.rewards[key].params["mask_delay"] = True
    cfg.rewards[key].params["delay_env_rew_ratio"] = 0.0

  # Low-height progress pays for lifting, while stationary half-standing
  # earns no positive height reward. Stable support enables locomotion again.
  cfg.rewards["getup_progress"] = RewardTermCfg(
    func=mdp.getup_progress, weight=2.0,
    params={"min_z": 0.06, "target_z": 0.365, "discount": 0.99},
  )
  cfg.rewards["getup_supported"] = RewardTermCfg(func=mdp.getup_supported, weight=6.0)

  if play:
    cfg.scene.num_envs = ROBORIGO_AMP_PLAY_NUM_ENVS
    # Effectively infinite episodes; every reset spawns a fallen frame so
    # get-up behavior can be inspected directly.
    cfg.episode_length_s = int(1e9)
    cfg.observations["actor"].enable_corruption = False
    cfg.curriculum = {}
    cfg.events["init_motion_loader"].params["delay_reset_env_ratio"] = 1.0
    # Play sessions start at step 0 — no warmup, spawn fallen immediately.
    cfg.events["init_motion_loader"].params["delay_warmup_env_steps"] = 0
    motion_event_keys = ("init_motion_loader", "reset_from_motion")
    motion_events = {k: cfg.events[k] for k in motion_event_keys}
    cfg.events.clear()
    cfg.events.update(motion_events)

  return cfg
