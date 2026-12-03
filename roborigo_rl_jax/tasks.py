"""The two training tasks of RoboRigo RL JAX.

`flat`: one flat floor and nothing else. No terrain course, no terrain scan, no terrain fields in the logs,
and the world model and the critic keep their terrain-free input widths. The curriculum only raises the
command envelope over the flat speed stages.

`rough`: the static ten-level terrain course. The world model and the critic receive the privileged terrain
scan, and the curriculum advances terrain level instead of the speed stages.

Every other field (domain randomization, network shapes, PPO/AMP schedule) is identical between the two tasks,
so a policy trained on one task can be evaluated against the other without a different observation contract.
"""

from __future__ import annotations

import dataclasses

# Only the fields that define the task differ; everything else stays the caller's value.
TASKS = {
    "flat": {"terrain": 0},
    "rough": {"terrain": 1},
}


def apply_task(cfg):
    """Apply the named task to a config, overriding its `terrain` field."""
    task = (cfg.task or "").strip().lower()
    if not task:
        return cfg
    if task not in TASKS:
        raise SystemExit(f"unknown task {task!r}; choose from {sorted(TASKS)}")
    return dataclasses.replace(cfg, **TASKS[task])
