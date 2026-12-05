"""Roborigo-specific AMP PPO configuration."""

from dataclasses import dataclass, field

from mjlab.rl import RslRlModelCfg, RslRlOnPolicyRunnerCfg, RslRlPpoAlgorithmCfg

from .env_cfgs import MOTION_DIR, MOTION_DIR_UNIFIED, RECOVERY_DIR, ROBORIGO_AMP_BODY_NAMES


@dataclass
class RslRlAmpPpoAlgorithmCfg(RslRlPpoAlgorithmCfg):
  """PPO config with the fixed-rate discriminator knob.

  The discriminator trains at a constant learning rate, decoupled from the
  policy's adaptive schedule (DroidUpE1 recipe).
  """

  amp_discriminator_lr: float = 1.0e-3
  # Left-right symmetry: per-minibatch mirror augmentation plus a 0.1-weighted
  # mirror action loss (DroidUpE1 recipe). The mirror function is rewritten
  # for mjlab's per-term observation layout (src/tasks/amp_loco/symmetry.py).
  symmetry_cfg: dict = field(
    default_factory=lambda: {
      "use_data_augmentation": True,
      "data_augmentation_func": "roborigo_rl_mjlab.tasks.amp_loco.symmetry:data_augmentation_func",
      "use_mirror_loss": True,
      "mirror_loss_coeff": 0.1,
    }
  )


@dataclass
class RslRlAmpRunnerCfg(RslRlOnPolicyRunnerCfg):
  amp_reward_coef: float = 0.4
  # A single .npz/dir path or a sequence of paths (see AMPLoader).
  amp_motion_files: str | tuple[str, ...] = ""
  amp_num_preload_transitions: int = 200000
  amp_task_reward_lerp: float = 0.7
  # Style annealing (Roborigo standing fix): hold lerp=1.0 (pure task reward)
  # for the first anneal_start_iter iterations, then anneal linearly to
  # amp_task_reward_lerp over anneal_iters. 0 disables the schedule (fixed
  # lerp from iteration 0).
  amp_task_reward_lerp_anneal_start_iter: int = 0
  amp_task_reward_lerp_anneal_iters: int = 500
  amp_discr_hidden_dims: list[int] = field(default_factory=lambda: [1024, 512, 256])
  min_normalized_std: list[float] = field(default_factory=lambda: [0.05] * 21)
  amp_body_names: tuple[str, ...] = ()
  amp_anchor_name: str = ""
  # Label-conditioned AMP discriminator (DroidUpE1 recipe).
  amp_use_labels: bool = True
  # Explicit label vocabulary. Empty = AMPLoader default (currently 6 names,
  # including "getup"). The walk-only flat task pins the legacy 5-name
  # vocabulary so older walk-only checkpoints (discriminator built with
  # label_dim=5) keep loading under this task; the recovery task uses the
  # default 6-name vocabulary.
  amp_label_names: tuple[str, ...] = ()
  # One label per motion file, aligned with the AMPLoader's sorted file
  # discovery order (run, run_mirror, side, side_l, side_r, side_trim, stand,
  # turn, turn_l, turn_r, turn_rl, turn_trim, walk, walk_moving).
  amp_motion_labels: tuple[str, ...] = (
    "run", "run",
    "side", "side", "side", "side",
    "stand",
    "turn", "turn", "turn", "turn", "turn",
    "walk", "walk",
  )
  # Sampling weight per motion file, aligned with the same discovery order.
  # walk/stand carry full weight; the rest are down-weighted (DroidUpE1).
  amp_motion_weights: tuple[float, ...] = (
    0.5, 0.5,  # run, run_mirror
    0.5, 0.5, 0.5, 0.5,  # side, side_l, side_r, side_trim
    1.0,  # stand
    0.5, 0.5, 0.5, 0.5, 0.5,  # turn, turn_l, turn_r, turn_rl, turn_trim
    1.0, 1.0,  # walk, walk_moving
  )
  # Expert transition interval: dataset frames (30 fps) are linearly
  # interpolated in continuous time so every (s, s') spans 0.02 s, matching
  # the policy step (DroidUpE1 recipe).
  amp_transition_dt: float = 0.02


def roborigo_amp_ppo_runner_cfg() -> RslRlAmpRunnerCfg:
  return RslRlAmpRunnerCfg(
    actor=RslRlModelCfg(
      hidden_dims=(512, 256, 128),
      activation="elu",
      # Raw (hand-scaled) observations, matching the validated DroidUpE1
      # recipe: the obs terms already carry per-field scales, and E1 trains
      # without an empirical normalizer.
      obs_normalization=False,
      distribution_cfg={
        "class_name": "GaussianDistribution",
        "init_std": 1.0,
        "std_type": "scalar",
      },
    ),
    critic=RslRlModelCfg(
      hidden_dims=(512, 256, 128),
      activation="elu",
      obs_normalization=False,
    ),
    algorithm=RslRlAmpPpoAlgorithmCfg(
      value_loss_coef=1.0,
      use_clipped_value_loss=True,
      clip_param=0.2,
      entropy_coef=0.01,
      num_learning_epochs=5,
      num_mini_batches=4,
      learning_rate=1.0e-3,
      schedule="adaptive",
      gamma=0.99,
      lam=0.95,
      desired_kl=0.01,
      max_grad_norm=1.0,
      amp_discriminator_lr=1.0e-3,
      class_name="AMPPPO",
    ),
    experiment_name="roborigo_amp",
    logger="tensorboard",
    upload_model=False,
    save_interval=100,
    num_steps_per_env=24,
    max_iterations=30000,
    # AMP style-reward balance. The anneal schedule is the VALIDATED Roborigo
    # recipe (2026-09 campaign): hold pure task reward (lerp=1.0) for the
    # first 2000 iterations so walking is established, then anneal to 0.85 —
    # a fixed lerp from iteration 0 anchors the policy in the standing basin
    # within ~100 iters, and a 0.7 terminal lerp erodes command tracking and
    # re-introduces a small-command dead zone (see roborigo-amp-v2 diagnosis).
    amp_reward_coef=0.4,
    # AMPLoader recursively reads the omnidirectional dataset.
    amp_motion_files=str(MOTION_DIR),
    amp_num_preload_transitions=200000,
    amp_task_reward_lerp=0.85,
    amp_task_reward_lerp_anneal_start_iter=2000,
    amp_task_reward_lerp_anneal_iters=500,
    amp_discr_hidden_dims=[1024, 512, 256],
    min_normalized_std=[0.05] * 21,
    amp_body_names=ROBORIGO_AMP_BODY_NAMES,
    amp_anchor_name="torso_link",
    # Legacy 5-name vocabulary: keeps old walk-only checkpoints loadable.
    amp_label_names=("walk", "run", "turn", "side", "stand"),
  )


# Discovery order across the multi-path loader: the re-exported amp_omni's 14
# clips sorted by name, then the 8 Roborigo get-up episodes sorted by name.
_ROBORIGO_AMP_LABELS = (
  "run", "run",
  "side", "side", "side", "side",
  "stand",
  "turn", "turn", "turn", "turn", "turn",
  "walk", "walk",
) + ("getup",) * 8
# Weights only differentiate clips *within* a label (label conditioning picks
# the label per policy transition first), so the get-up episodes keep 1.0.
_ROBORIGO_AMP_WEIGHTS = (
  0.5, 0.5,  # run, run_mirror
  0.5, 0.5, 0.5, 0.5,  # side, side_l, side_r, side_trim
  1.0,  # stand
  0.5, 0.5, 0.5, 0.5, 0.5,  # turn, turn_l, turn_r, turn_rl, turn_trim
  1.0, 1.0,  # walk, walk_moving
) + (1.0,) * 8


def roborigo_amp_recovery_ppo_runner_cfg() -> RslRlAmpRunnerCfg:
  """Runner cfg for the unified walk + fall-recovery task.

  Trained from scratch: the "getup" label extends the discriminator one-hot
  (5 -> 6), which is shape-incompatible with the walk-only checkpoint.
  """
  return RslRlAmpRunnerCfg(
    actor=RslRlModelCfg(
      hidden_dims=(512, 256, 128),
      activation="elu",
      obs_normalization=False,
      distribution_cfg={
        "class_name": "GaussianDistribution",
        "init_std": 1.0,
        "std_type": "scalar",
      },
    ),
    critic=RslRlModelCfg(
      hidden_dims=(512, 256, 128),
      activation="elu",
      obs_normalization=False,
    ),
    algorithm=RslRlAmpPpoAlgorithmCfg(
      value_loss_coef=1.0,
      use_clipped_value_loss=True,
      clip_param=0.2,
      entropy_coef=0.01,
      num_learning_epochs=5,
      num_mini_batches=4,
      learning_rate=1.0e-3,
      schedule="adaptive",
      gamma=0.99,
      lam=0.95,
      desired_kl=0.01,
      max_grad_norm=1.0,
      amp_discriminator_lr=1.0e-3,
      class_name="AMPPPO",
    ),
    experiment_name="roborigo_amp_recovery",
    logger="tensorboard",
    upload_model=False,
    save_interval=100,
    num_steps_per_env=24,
    max_iterations=20000,
    amp_reward_coef=0.4,
    # Discriminator sees locomotion + recovery clips (multi-path loader).
    amp_motion_files=(str(MOTION_DIR_UNIFIED), str(RECOVERY_DIR)),
    amp_num_preload_transitions=200000,
    amp_task_reward_lerp=0.85,
    # Same hold as the validated walk-only recipe (2000): locomotion must be
    # established before the style term participates (Roborigo anchoring lesson).
    # Recovery spawns and delayed termination remain disabled during the hold.
    # Recovery starts at iteration 2000 alongside style annealing.
    amp_task_reward_lerp_anneal_start_iter=2000,
    amp_task_reward_lerp_anneal_iters=500,
    amp_discr_hidden_dims=[1024, 512, 256],
    min_normalized_std=[0.05] * 21,
    amp_body_names=ROBORIGO_AMP_BODY_NAMES,
    amp_anchor_name="torso_link",
    amp_motion_labels=_ROBORIGO_AMP_LABELS,
    amp_motion_weights=_ROBORIGO_AMP_WEIGHTS,
  )
