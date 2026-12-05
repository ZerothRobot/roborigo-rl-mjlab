from __future__ import annotations

from typing import TYPE_CHECKING

import torch

from mjlab.managers.termination_manager import TerminationManager
from mjlab.sensor import ContactSensor

if TYPE_CHECKING:
  from mjlab.envs import ManagerBasedRlEnv


def illegal_contact(
    env: ManagerBasedRlEnv,
    sensor_name: str,
    threshold: float = 1.0,
) -> torch.Tensor:
    """Terminate when a non-foot body exceeds the contact-force threshold."""
    sensor: ContactSensor = env.scene[sensor_name]
    assert sensor.data.force_history is not None
    force = torch.linalg.vector_norm(sensor.data.force_history, dim=-1).amax(dim=2)
    return torch.sum(force > threshold, dim=1) > 0


def supported_stand(env: ManagerBasedRlEnv, stand_z: float = 0.35) -> torch.Tensor:
    """Same support criterion as the fixed-window Roborigo recovery benchmark."""
    robot = env.scene["robot"]
    torso = robot.find_bodies("torso_link")[0][0]
    q = robot.data.body_link_quat_w[:, torso]
    up = 1.0 - 2.0 * (q[:, 1].square() + q[:, 2].square())
    forces = []
    for name in ("feet_ground_contact", "recovery_nonfoot_contact"):
        force = env.scene[name].data.force
        forces.append(force.norm(dim=-1).reshape(env.num_envs, -1).amax(-1))
    z = robot.data.body_link_pos_w[:, 0, 2] - env.scene.env_origins[:, 2]
    omega = robot.data.body_link_ang_vel_w[:, torso].norm(dim=-1)
    return ((z > stand_z) & (up >= 0.8660254037844386)
            & (forces[0] > 5.0) & (forces[1] < 5.0) & (omega < 1.0))


class DelayedTerminationManager(TerminationManager):
    """A bounded recovery attempt; only supported standing ends it early."""

    def __init__(self, base, delay_env_mask, max_delay_steps,
                 warmup_env_steps=0, stand_z=0.35, stand_hold_steps=25):
        self.__dict__.update(base.__dict__)
        self._delay_env_mask = delay_env_mask
        self._delay_counters = torch.zeros_like(delay_env_mask, dtype=torch.long)
        self._stood_counters = torch.zeros_like(self._delay_counters)
        self._recovery_engaged = torch.zeros_like(delay_env_mask)
        self._max_delay_steps = max_delay_steps
        self._warmup_env_steps = warmup_env_steps
        self._stand_z = stand_z
        self._stand_hold_steps = stand_hold_steps
        self._previous_height = torch.zeros_like(delay_env_mask, dtype=torch.float)
        self._height_before_step = self._previous_height.clone()
        self._height_valid = torch.zeros_like(delay_env_mask)
        self._progress_valid = torch.zeros_like(delay_env_mask)
        self._supported = torch.zeros_like(delay_env_mask)
        self._just_recovered = torch.zeros_like(delay_env_mask)

    @property
    def delay_active(self):
        return self._env.common_step_counter >= self._warmup_env_steps

    @property
    def recovery_engaged(self):
        return self._recovery_engaged

    def reset(self, env_ids=None):
        extras = super().reset(env_ids)
        ids = slice(None) if env_ids is None else env_ids
        self._delay_counters[ids] = 0
        self._stood_counters[ids] = 0
        self._height_valid[ids] = False
        self._progress_valid[ids] = False
        self._just_recovered[ids] = False
        # Reset events run before manager.reset: clip IDs identify expert spawns.
        clips = getattr(self._env, "_recovery_clip_ids", None)
        self._recovery_engaged[ids] = False
        if self.delay_active and clips is not None:
            self._recovery_engaged[ids] = self._delay_env_mask[ids] & (clips[ids] >= 0)
        return extras

    def compute(self):
        dones = super().compute()
        z = (self._env.scene["robot"].data.body_link_pos_w[:, 0, 2]
             - self._env.scene.env_origins[:, 2])
        self._height_before_step.copy_(self._previous_height)
        self._progress_valid.copy_(self._height_valid & self._recovery_engaged)
        self._previous_height.copy_(z)
        self._height_valid.fill_(True)
        self._just_recovered.zero_()
        if self._max_delay_steps <= 0 or not self.delay_active:
            self._delay_counters.zero_()
            self._recovery_engaged.zero_()
            self._stood_counters.zero_()
            return dones

        self._recovery_engaged |= self._delay_env_mask & self._terminated_buf
        self._supported = supported_stand(self._env, self._stand_z)
        stood = self._supported & self._recovery_engaged
        self._stood_counters = torch.where(
            stood, self._stood_counters + 1, torch.zeros_like(self._stood_counters))
        self._just_recovered = self._recovery_engaged & (self._stood_counters >= self._stand_hold_steps)
        self._recovery_engaged &= ~self._just_recovered
        self._delay_counters = torch.where(
            self._recovery_engaged, self._delay_counters + 1,
            torch.zeros_like(self._delay_counters))
        expired = self._recovery_engaged & (self._delay_counters >= self._max_delay_steps)
        self._terminated_buf[self._recovery_engaged & ~expired] = False
        self._terminated_buf[expired] = True
        # Numerical failures must reset immediately, even during recovery.
        fatal = getattr(self, "_term_dones", {}).get("nan")
        if fatal is not None:
            self._terminated_buf |= fatal
        # Episode timeouts always survive; reset() clears all attempt state.
        return self._truncated_buf | self._terminated_buf
