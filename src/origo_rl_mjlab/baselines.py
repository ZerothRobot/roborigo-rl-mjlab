"""Origo baseline checkpoint registry.

A *baseline* is a curated, named checkpoint that serves as the reference
("SOTA") model for its task.  Baselines are consumed by ``scripts/play.py``:

- ``--list-baselines`` prints every registered entry.
- ``--baseline <key>`` launches play with the entry's task and checkpoint
  (the task id may be omitted — it is derived from the entry).
- While the Viser viewer is running, the "Baselines" folder in the Controls
  tab hot-swaps between entries registered for the current task.

Curated copies of the SOTA checkpoints live in ``baselines/<key>/`` at the
repository root, so play always uses a clean, version-controllable artifact
instead of hunting through the (large, noisy) ``logs/`` tree.  Each entry
annotates its origin in ``log_path`` — the relative path inside ``logs/``
that produced the reference results.  ``sync_baselines()`` re-copies any
entry from ``log_path`` into ``baselines/`` (e.g. after a new run
supersedes an entry: update ``checkpoint``/``log_path`` here, re-pin, and
re-sync via ``scripts/sync_baselines.py``).
"""

from __future__ import annotations

import shutil
from dataclasses import dataclass
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[2]


@dataclass(frozen=True)
class Baseline:
  """A named reference checkpoint for one registered task."""

  key: str
  """CLI/GUI identifier, e.g. ``origo-amp-walk-sota``."""
  title: str
  """Human-readable label shown by ``--list-baselines`` and in the Viser GUI."""
  task_id: str
  """Registry task the checkpoint plays with (observation space must match)."""
  checkpoint: str
  """Path to the ``model_*.pt`` file, relative to the repository root.
  Prefer a curated copy under ``baselines/<key>/``."""
  iteration: int | None = None
  """Training iteration the checkpoint was taken at, if known."""
  motion_file: str | None = None
  """Optional motion file override; None keeps the task default."""
  log_path: str | None = None
  """Provenance: relative path of the checkpoint inside ``logs/`` that this
  baseline was curated from.  Used for annotation and by ``sync_baselines``."""
  description: str = ""
  """One-line note on why this checkpoint is the task's reference."""

  @property
  def path(self) -> Path:
    return _REPO_ROOT / self.checkpoint


BASELINES: dict[str, Baseline] = {}


def register_baseline(baseline: Baseline) -> Baseline:
  BASELINES[baseline.key] = baseline
  return baseline


def iter_baselines() -> list[Baseline]:
  """All registered baselines in registration (priority) order."""
  return list(BASELINES.values())


def get_baseline(key: str) -> Baseline:
  try:
    return BASELINES[key]
  except KeyError:
    known = ", ".join(BASELINES) or "<none registered>"
    raise KeyError(f"Unknown baseline '{key}'. Registered baselines: {known}") from None


def resolve_baseline(key: str, task_id: str | None = None) -> Baseline:
  """Look up ``key`` and optionally verify it belongs to ``task_id``."""
  baseline = get_baseline(key)
  if task_id is not None and baseline.task_id != task_id:
    raise ValueError(
      f"Baseline '{key}' plays with task '{baseline.task_id}', "
      f"but play was launched with '{task_id}'. Matching baselines: "
      f"{[b.key for b in baselines_for_task(task_id)] or '<none>'}"
    )
  return baseline


def baselines_for_task(task_id: str) -> list[Baseline]:
  """Baselines hot-swappable inside the given task (same observation space)."""
  return [b for b in BASELINES.values() if b.task_id == task_id]


def sync_baselines(
  overwrite: bool = False,
  dry_run: bool = False,
  strict: bool = False,
) -> list[str]:
  """Re-copy each baseline from its annotated ``log_path`` into ``baselines/``.

  Copies are skipped when the target already exists unless ``overwrite`` is
  set.  Returns a list of human-readable copy/no-op/missing lines.

  ``log_path`` 指向产生该检查点的 ``logs/`` 目录。随迁移携带的 SOTA 权重标注的是
  迁移前仓库的日志路径，本仓库没有那些文件，因此这类条目会以 ``[missing]`` 报告并跳过，
  不影响其余条目同步。传 ``strict=True`` 时改为抛 ``FileNotFoundError``。
  """
  lines: list[str] = []
  for baseline in iter_baselines():
    if not baseline.log_path:
      continue
    src = _REPO_ROOT / baseline.log_path
    dst = baseline.path
    if dst.exists() and not overwrite:
      lines.append(f"[skip]  {baseline.key}: {baseline.checkpoint} already exists")
      continue
    if not src.exists():
      if strict:
        raise FileNotFoundError(
          f"Baseline '{baseline.key}': source log checkpoint missing: "
          f"{baseline.log_path}"
        )
      lines.append(f"[missing]  {baseline.key}: {baseline.log_path} (源日志不在本仓库)")
      continue
    if dry_run:
      lines.append(f"[copy]  {baseline.key}: {baseline.log_path} -> {baseline.checkpoint}")
      continue
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    lines.append(f"[copy]  {baseline.key}: {baseline.log_path} -> {baseline.checkpoint}")
  return lines


# ---------------------------------------------------------------------------
# Origo SOTA 检查点（效果展示线）。
#
# 这批权重是迁移前仓库的 SOTA 副本，随本次迁移一并携带（目录前缀 edu3_*_sota
# → origo_*_sota），并已逐个实测：能加载进下方登记的任务并跑出动作。
#
# 关于 ``log_path``：它标注的是**迁移前仓库**里产生该检查点的日志相对路径
# （因此字符串保留那里的原始目录名）。本仓库不含 ``logs/``，所以对这几个条目
# ``sync_baselines()`` 找不到源文件 —— 它只对"本仓库新训出来的 SOTA"有意义。
#
# 未携带的两个历史文件：
#   * ``model_8800.pt``（AMP）：其 actor 观测为 276 维，与当前 AMP 任务的
#     360 维布局结构不兼容，加载会报 size mismatch。
#   * ``model_15500.pt``（dance）：其对应任务未注册，且所要求的
#     ``dance1_subject2.npz`` 动作文件不存在。
# ---------------------------------------------------------------------------

register_baseline(Baseline(
  key="origo-getup-progress-sota",
  title="Origo SOTA: 渐进式倒地自起 (Origo-GetUp)",
  task_id="Origo-GetUp",
  checkpoint="baselines/origo_getup_progress_sota/model_4999.pt",
  iteration=4999,
  log_path=(
    "logs/rsl_rl/edu3_nqj13_getup_noamp_progress/"
    "2026-09-24_16-11-46_progress_pose_effort_v2_4096x5000_20260924/"
    "model_4999.pt"
  ),
  description=(
    "4096 环境训练至 5000 iter 的渐进式倒地自起策略；固定种子 128 环境评估"
    "严格起身成功率 128/128，中位起身时间 0.62 s，默认站姿关节 RMSE 0.045 rad。"
  ),
))

register_baseline(Baseline(
  key="origo-amp-walk-sota",
  title="Origo SOTA: AMP 行走 (Origo-AMP-Flat)",
  task_id="Origo-AMP-Flat",
  checkpoint="baselines/origo_amp_walk_sota/model_31699.pt",
  iteration=31699,
  log_path=(
    "logs/rsl_rl/edu3_nqj13_amp/2026-09-18_17-36-08_expC2_lerp085_resume/"
    "model_31699.pt"
  ),
  description=(
    "AMP 速度跟踪行走策略，当前 AMP 任务最优模型。配方：风格奖励退火"
    "（lerp=1.0 至 iter2000，2000-2500 线性退至 0.85），完整训练 31699 iter。"
    "无头评测：vx=0.5→0.73、vx=0.8→0.84、wz=0.5→0.48 跟踪，站立安定。"
  ),
))

register_baseline(Baseline(
  key="origo-velocity-walk-sota",
  title="Origo SOTA: 标准速度行走 (Origo-Flat-No-IMU)",
  task_id="Origo-Flat-No-IMU",
  checkpoint="baselines/origo_velocity_walk_sota/model_9999.pt",
  iteration=9999,
  log_path="logs/rsl_rl/edu3_nqj13_velocity/2026-08-31_03-49-28/model_9999.pt",
  description=(
    "标准 PPO 速度跟踪策略（非 AMP），完整训练 9999 iter。"
    "该检查点不含 base 角速度/线速度观测，回放需用 No-IMU 变体。"
  ),
))

register_baseline(Baseline(
  key="origo-tracking-walk-sota",
  title="Origo SOTA: 运动模仿跟踪 (Origo-Tracking-Full-State)",
  task_id="Origo-Tracking-Full-State",
  checkpoint="baselines/origo_tracking_walk_sota/model_7000.pt",
  iteration=7000,
  log_path="logs/rsl_rl/edu3_nqj13_tracking/2026-08-31_03-18-28/model_7000.pt",
  description=(
    "BeyondMimic 全身运动跟踪策略，最新一次完整训练（7000 iter）。"
    "该检查点使用旧的锚点位置观测，回放需用 Full-State 变体；"
    "回放使用任务默认动作 amp_omni/walk.npz。"
  ),
))

