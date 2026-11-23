"""RoboRigo baseline checkpoint registry.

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
  """CLI/GUI identifier, e.g. ``roborigo-amp-walk-sota``."""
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
# RoboRigo SOTA 检查点（效果展示线）。
#
# 当前仅登记 1 条：平地全向 AMP 行走（RoboRigo-AMP-Flat）。它按现行执行器参数训练
# （腿 25 N·m、髋侧摆/偏航与躯干 10 N·m、踝 10 N·m，取值来自 roborigo-description），
# 因此其评测结论与当前仿真、实机力矩一致。
#
# 选择规则：候选取自 2026-10-22_22-26-49_amp_flat_4096x20000 的 14000-19999 轮，
# 固定协议评测（128 环境 × 2500 步、确定性策略、关闭观测噪声），先比摔倒次数、
# 再比跟踪误差；18000 轮在候选中摔倒最少，跟踪误差与最低者相差在噪声内。
#
# 只登记在当前执行器参数下训练的检查点，保证基线结论与当前仿真、实机力矩一致。
# ---------------------------------------------------------------------------

register_baseline(Baseline(
  key="roborigo-amp-walk-sota",
  title="RoboRigo SOTA: AMP 全向行走 (RoboRigo-AMP-Flat)",
  task_id="RoboRigo-AMP-Flat",
  checkpoint="baselines/roborigo_amp_walk_sota/model_18000.pt",
  iteration=18000,
  log_path=(
    "logs/rsl_rl/roborigo_amp/2026-10-22_22-26-49_amp_flat_4096x20000/"
    "model_18000.pt"
  ),
  description=(
    "现行执行器参数下的平地全向 AMP 策略：4096 环境、20000 轮、每 500 轮保存。"
    "固定协议评测（128 环境 × 2500 步、确定性策略、关闭观测噪声）：线速度误差"
    "0.232 m/s、偏航误差 0.436 rad/s、32 万环境步 1 次摔倒；高速与大幅转向的"
    "欠跟踪源于腿/踝力矩饱和。"
  ),
))

