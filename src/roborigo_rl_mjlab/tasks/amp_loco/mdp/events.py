from __future__ import annotations

from typing import TYPE_CHECKING

import torch

from mjlab.entity import Entity
from mjlab.managers.reward_manager import RewardManager
from mjlab.managers.scene_entity_config import SceneEntityCfg

if TYPE_CHECKING:
    from mjlab.envs import ManagerBasedRlEnv

from roborigo_rl_mjlab.tasks.amp_loco.ampmotion_loader import MotionLoader
from roborigo_rl_mjlab.tasks.amp_loco.mdp.terminations import DelayedTerminationManager

_DEFAULT_ASSET_CFG = SceneEntityCfg("robot")


class MotionResetManager:
    """Manages motion frame data and delayed-reset logic for AMP environments."""

    _instance: MotionResetManager | None = None

    def __init__(self) -> None:
        self.walk_run_frames: dict[str, dict[str, torch.Tensor]] = {}
        self.recovery_frames: dict[str, dict[str, torch.Tensor]] = {}

    @classmethod
    def get(cls) -> MotionResetManager:
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    # ------------------------------------------------------------------
    # Initialization
    # ------------------------------------------------------------------

    def init(
        self,
        env: ManagerBasedRlEnv,
        motion_dir: str,
        recovery_dir: str | None = None,
        reset_frame_max_speed: float | None = None,
        recovery_frame_max_height: float | None = None,
    ) -> None:
        if motion_dir in self.walk_run_frames:
            return

        loader = MotionLoader(
            motion_dir=motion_dir,
            tgt_body_indexes=[],
            tgt_anchor_indexes=0,
            feet_indexes=0,
            device=str(env.device),
            recovery_dir=recovery_dir,
        )

        self.walk_run_frames[motion_dir] = self._concat_frames(loader.motion_data)
        motion_count = self.walk_run_frames[motion_dir]["root_pos"].shape[0]
        print(f"[MotionResetManager] Loaded {len(loader.motion_data)} clips, {motion_count} frames from {motion_dir}")

        # Low-speed filter for walk/reset frames: a from-scratch policy cannot
        # survive being spawned mid-stride at 2 m/s (base_height kills it within
        # a few steps and locomotion never emerges). Restricting normal envs to
        # near-static frames reproduces the validated reset_base-like initial
        # regime. Recovery frames are filtered separately by root height.
        if reset_frame_max_speed is not None:
            frames = self.walk_run_frames[motion_dir]
            speed = torch.linalg.vector_norm(frames["root_lin_vel"], dim=-1)
            keep = speed < reset_frame_max_speed
            if keep.any():
                self.walk_run_frames[motion_dir] = {k: v[keep] for k, v in frames.items()}
            kept = int(keep.sum())
            print(
                f"[MotionResetManager] Speed filter <{reset_frame_max_speed} m/s: "
                f"kept {kept}/{motion_count} reset frames"
            )

        if loader.motion_data_recovery:
            self.recovery_frames[motion_dir] = self._concat_frames(loader.motion_data_recovery)
            recovery_count = self.recovery_frames[motion_dir]["root_pos"].shape[0]
            print(f"[MotionResetManager] Loaded {len(loader.motion_data_recovery)} recovery clips, {recovery_count} frames from {recovery_dir}")
            if recovery_frame_max_height is not None:
                frames = self.recovery_frames[motion_dir]
                keep = frames["root_pos"][:, 2] < recovery_frame_max_height
                if keep.any():
                    self.recovery_frames[motion_dir] = {k: v[keep] for k, v in frames.items()}
                kept = int(keep.sum())
                print(
                    f"[MotionResetManager] Recovery height filter "
                    f"<{recovery_frame_max_height} m: kept {kept}/{recovery_count} "
                    f"reset frames"
                )

    # ------------------------------------------------------------------
    # Reset
    # ------------------------------------------------------------------

    def reset(
        self,
        env: ManagerBasedRlEnv,
        env_ids: torch.Tensor | None,
        motion_dir: str,
        asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
    ) -> None:
        if env_ids is None:
            env_ids = torch.arange(env.num_envs, device=env.device, dtype=torch.int)

        if len(env_ids) == 0:
            return

        # Split into delay envs and normal envs.
        delay_mask = self._get_delay_env_mask(env)
        if delay_mask is not None:
            is_delay = delay_mask[env_ids]
            delay_ids = env_ids[is_delay]
            normal_ids = env_ids[~is_delay]
        else:
            delay_ids = env_ids[:0]  # empty
            normal_ids = env_ids

        # Reset normal envs with walk/run data.
        if len(normal_ids) > 0:
            self._set_recovery_clip_ids(env, normal_ids, -1)
            self._write_reset_state(env, normal_ids, self.walk_run_frames[motion_dir], asset_cfg)

        # Reset delay envs with recovery data (fallback to walk/run if unavailable).
        if len(delay_ids) > 0:
            recovery = self.recovery_frames.get(motion_dir)
            if recovery is not None:
                self._write_reset_state(
                    env, delay_ids, recovery, asset_cfg, recovery_reset=True
                )
            else:
                self._write_reset_state(env, delay_ids, self.walk_run_frames[motion_dir], asset_cfg)

    @staticmethod
    def _set_recovery_clip_ids(
        env: ManagerBasedRlEnv, env_ids: torch.Tensor, value: int
    ) -> None:
        clip_ids = getattr(env, "_recovery_clip_ids", None)
        if clip_ids is None or clip_ids.shape[0] != env.num_envs:
            clip_ids = torch.full(
                (env.num_envs,), -1, dtype=torch.long, device=env.device
            )
            env._recovery_clip_ids = clip_ids
        clip_ids[env_ids] = value

    def _get_delay_env_mask(self, env: ManagerBasedRlEnv) -> torch.Tensor | None:
        """Get active delay env mask from DelayedTerminationManager if installed.

        Returns None during the warmup phase so every env resets from walk
        frames (recovery spawns only begin once the delay window engages).
        """
        tm = env.termination_manager
        if isinstance(tm, DelayedTerminationManager) and tm.delay_active:
            return tm._delay_env_mask
        return None

    def _write_reset_state(
        self,
        env: ManagerBasedRlEnv,
        env_ids: torch.Tensor,
        frames: dict[str, torch.Tensor],
        asset_cfg: SceneEntityCfg,
        recovery_reset: bool = False,
    ) -> None:
        total_frames = frames["root_pos"].shape[0]
        num_reset = len(env_ids)
        idx = torch.randint(0, total_frames, (num_reset,), device=env.device)

        if recovery_reset:
            self._set_recovery_clip_ids(env, env_ids, -1)
            if "clip_id" in frames:
                clip_ids = getattr(env, "_recovery_clip_ids")
                clip_ids[env_ids] = frames["clip_id"][idx]

        asset: Entity = env.scene[asset_cfg.name]

        # --- Root pose ---
        root_pos = frames["root_pos"][idx]
        root_quat = frames["root_quat"][idx]
        positions = env.scene.env_origins[env_ids].clone()

        # --- Key Fix for terrain ---
        terrain_z = positions[:, 2].clone()
        positions[:, 2] = terrain_z + root_pos[:, 2]

        root_pose = torch.cat([positions, root_quat], dim=-1)
        asset.write_root_link_pose_to_sim(root_pose, env_ids=env_ids)

        # --- Root velocity ---
        root_vel = torch.cat([frames["root_lin_vel"][idx], frames["root_ang_vel"][idx]], dim=-1)
        asset.write_root_link_velocity_to_sim(root_vel, env_ids=env_ids)

        # --- Joint state ---
        joint_pos = frames["joint_pos"][idx]
        joint_vel = frames["joint_vel"][idx]

        soft_joint_pos_limits = asset.data.soft_joint_pos_limits
        assert soft_joint_pos_limits is not None
        joint_pos_limits = soft_joint_pos_limits[env_ids][:, asset_cfg.joint_ids]
        joint_pos_clamped = joint_pos[:, asset_cfg.joint_ids].clamp_(
            joint_pos_limits[..., 0], joint_pos_limits[..., 1]
        )

        joint_ids = asset_cfg.joint_ids
        if isinstance(joint_ids, list):
            joint_ids = torch.tensor(joint_ids, device=env.device)

        asset.write_joint_state_to_sim(
            joint_pos_clamped,
            joint_vel[:, asset_cfg.joint_ids],
            env_ids=env_ids,
            joint_ids=joint_ids,
        )

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _concat_frames(motions: list[dict]) -> dict[str, torch.Tensor]:
        root_pos_list = []
        root_quat_list = []
        root_lin_vel_list = []
        root_ang_vel_list = []
        joint_pos_list = []
        joint_vel_list = []
        clip_id_list = []
        for clip_id, motion in enumerate(motions):
            root_pos_list.append(motion["body_pos_w"][:, 0, :])
            root_quat_list.append(motion["body_quat_w"][:, 0, :])
            root_lin_vel_list.append(motion["body_lin_vel_w"][:, 0, :])
            root_ang_vel_list.append(motion["body_ang_vel_w"][:, 0, :])
            joint_pos_list.append(motion["dof_pos"])
            joint_vel_list.append(motion["dof_vel"])
            clip_id_list.append(
                torch.full(
                    (motion["dof_pos"].shape[0],),
                    clip_id,
                    dtype=torch.long,
                    device=motion["dof_pos"].device,
                )
            )
        return {
            "root_pos": torch.cat(root_pos_list, dim=0),
            "root_quat": torch.cat(root_quat_list, dim=0),
            "root_lin_vel": torch.cat(root_lin_vel_list, dim=0),
            "root_ang_vel": torch.cat(root_ang_vel_list, dim=0),
            "joint_pos": torch.cat(joint_pos_list, dim=0),
            "joint_vel": torch.cat(joint_vel_list, dim=0),
            "clip_id": torch.cat(clip_id_list, dim=0),
        }


# ------------------------------------------------------------------
# Delay-aware reward wrapper
# ------------------------------------------------------------------

class DelayAwareRewardManager(RewardManager):
    """Ablate locomotion constraints only during active recovery."""

    _MASKED_TERMS = frozenset(("track_lin_vel_xy", "track_ang_vel_z"))
    _STAND_TERMS = frozenset(
        (
            "flat_orientation", "torso_orientation", "torso_ang_vel_xy",
            "torso_roll", "torso_roll_ang_vel", "stand_torso_pitch",
            "stand_hip_yaw", "stand_waist_yaw", "stand_shoulder_roll",
            "stand_shoulder_yaw", "stand_feet_heading", "stable_stand_hip_roll",
            "stable_stand_feet_fore_aft", "stable_stand_feet_lateral_center",
            "feet_spacing", "feet_support_roll",
        )
    )

    _MOTION_TERMS = frozenset((
        "lin_vel_z", "ang_vel_xy", "joint_vel", "joint_acc", "action_rate",
        "action_smoothness", "ankle_roll_action_rate", "undesired_contacts",
    ))

    def __init__(self, base: RewardManager, recovery_motion_penalty_scale: float = 0.0) -> None:
        # Steal all internal state from the base manager (avoid re-init).
        self.__dict__.update(base.__dict__)
        self._motion_scale = recovery_motion_penalty_scale
        self._motion_idx = [i for i, name in enumerate(self._term_names) if name in self._MOTION_TERMS]
        self._masked_idx = [
            i for i, name in enumerate(self._term_names) if name in self._MASKED_TERMS
        ]
        self._stand_idx = [
            i for i, name in enumerate(self._term_names) if name in self._STAND_TERMS
        ]

    def compute(self, dt: float) -> torch.Tensor:
        total = super().compute(dt)

        tm = self._env.termination_manager
        delay_env_mask = getattr(tm, "_delay_env_mask", None)
        engaged = getattr(tm, "recovery_engaged", None)
        if not isinstance(delay_env_mask, torch.Tensor) or not isinstance(engaged, torch.Tensor):
            return total
        active = delay_env_mask & engaged
        if not active.any():
            return total

        # Restore posture costs only once feet support an upright body.
        # Retain joint limits/self collision/terminal costs throughout recovery.
        stand_phase = tm._supported.float()
        for i, name in enumerate(self._term_names):
            scale = None
            if i in self._masked_idx:
                scale = 0.0
            elif i in self._motion_idx:
                scale = self._motion_scale
            elif i in self._stand_idx:
                scale = stand_phase
            if scale is None:
                continue
            old = self._step_reward[:, i].clone()
            new = torch.where(active, old * scale, old)
            change = (new - old) * (dt if self._scale_by_dt else 1.0)
            self._step_reward[:, i] = new
            self._episode_sums[name] += change
            total += change
        self._reward_buf = total
        return total


# ------------------------------------------------------------------
# Event callback wrappers (thin delegates to singleton)
# ------------------------------------------------------------------

def init_motion_loader(
    env: ManagerBasedRlEnv,
    env_ids: torch.Tensor | None,
    motion_dir: str,
    recovery_dir: str | None = None,
    delay_reset_env_ratio: float = 0.0,
    max_delay_steps: int = 0,
    reset_frame_max_speed: float | None = None,
    delay_warmup_env_steps: int = 0,
    recovery_motion_penalty_scale: float = 0.0,
    recovery_frame_max_height: float | None = None,
) -> None:
    """Startup event: load motion data and optionally install delayed termination."""
    MotionResetManager.get().init(
        env=env,
        motion_dir=motion_dir,
        recovery_dir=recovery_dir,
        reset_frame_max_speed=reset_frame_max_speed,
        recovery_frame_max_height=recovery_frame_max_height,
    )

    # Install DelayedTerminationManager if requested.
    num_delay = int(env.num_envs * delay_reset_env_ratio)
    if num_delay > 0 and max_delay_steps > 0:
        delay_mask = torch.zeros(env.num_envs, dtype=torch.bool, device=env.device)
        delay_indices = torch.randperm(env.num_envs, device=env.device)[:num_delay]
        delay_mask[delay_indices] = True
        env.termination_manager = DelayedTerminationManager(
            base=env.termination_manager,
            delay_env_mask=delay_mask,
            max_delay_steps=max_delay_steps,
            warmup_env_steps=delay_warmup_env_steps,
        )
        print(
            "[init_motion_loader] DelayedTerminationManager installed: "
            f"{num_delay}/{env.num_envs} envs, max_delay_steps={max_delay_steps}"
            + (f", warmup={delay_warmup_env_steps} steps" if delay_warmup_env_steps > 0 else "")
        )
        # Wrap the reward manager so in-window envs lose command tracking while
        # retaining posture/contact stabilization for the final stand-up.
        env.reward_manager = DelayAwareRewardManager(env.reward_manager, recovery_motion_penalty_scale)
        print("[init_motion_loader] DelayAwareRewardManager installed")


def reset_from_motion_data(
    env: ManagerBasedRlEnv,
    env_ids: torch.Tensor | None,
    motion_dir: str,
    asset_cfg: SceneEntityCfg = _DEFAULT_ASSET_CFG,
) -> None:
    """Reset event: reset envs from random motion frames, with delay support."""
    MotionResetManager.get().reset(
        env=env,
        env_ids=env_ids,
        motion_dir=motion_dir,
        asset_cfg=asset_cfg,
    )
