# Copyright (c) 2021-2024, The RSL-RL Project Developers.
# All rights reserved.
# Original code is licensed under the BSD-3-Clause license.
#
# Copyright (c) 2022-2025, The Isaac Lab Project Developers.
# All rights reserved.
#
# Copyright (c) 2025-2026, The Legged Lab Project Developers.
# All rights reserved.
#
# Copyright (c) 2025-2026, The TienKung-Lab Project Developers.
# All rights reserved.
# Modifications are licensed under the BSD-3-Clause license.
#
# This file contains code derived from the RSL-RL, Isaac Lab, and Legged Lab Projects,
# with additional modifications by the TienKung-Lab Project,
# and is distributed under the BSD-3-Clause license.

import numpy as np
import torch


class ReplayBuffer:
    """Fixed-size buffer to store experience tuples."""

    def __init__(self, obs_dim, buffer_size, device, label_dim: int = 0):
        """Initialize a ReplayBuffer object.
        Arguments:
            buffer_size (int): maximum size of buffer
            label_dim (int): >0 stores per-transition style labels for
                label-conditioned AMP discrimination.
        """
        self.states = torch.zeros(buffer_size, obs_dim).to(device)
        self.next_states = torch.zeros(buffer_size, obs_dim).to(device)
        self.labels = (
            torch.zeros(buffer_size, dtype=torch.long).to(device)
            if label_dim > 0
            else None
        )
        self.buffer_size = buffer_size
        self.device = device

        self.step = 0
        self.num_samples = 0

    def insert(self, states, next_states, labels=None):
        """Add new states to memory."""

        num_states = states.shape[0]
        start_idx = self.step
        end_idx = self.step + num_states

        def _slice(buf, source):
            if end_idx > self.buffer_size:
                buf[self.step : self.buffer_size] = source[: self.buffer_size - self.step]
                buf[: end_idx - self.buffer_size] = source[self.buffer_size - self.step :]
            else:
                buf[start_idx:end_idx] = source

        _slice(self.states, states)
        _slice(self.next_states, next_states)
        if self.labels is not None:
            assert labels is not None, "ReplayBuffer expects labels (label_dim > 0)."
            _slice(self.labels, labels.reshape(-1).long())

        self.num_samples = min(self.buffer_size, max(end_idx, self.num_samples))
        self.step = (self.step + num_states) % self.buffer_size

    def feed_forward_generator(self, num_mini_batch, mini_batch_size):
        for _ in range(num_mini_batch):
            sample_idxs = np.random.choice(self.num_samples, size=mini_batch_size)
            if self.labels is not None:
                yield (
                    self.states[sample_idxs].to(self.device),
                    self.next_states[sample_idxs].to(self.device),
                    self.labels[sample_idxs].to(self.device),
                )
            else:
                yield (
                    self.states[sample_idxs].to(self.device),
                    self.next_states[sample_idxs].to(self.device),
                )
