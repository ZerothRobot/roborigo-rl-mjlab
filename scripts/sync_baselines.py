"""把 ``logs/`` 里的 SOTA 检查点同步成 ``baselines/`` 下的干净副本。

读取 ``roborigo_rl_mjlab/baselines.py`` 的注册表，把每条记录 ``log_path`` 指向的检查点
复制到 ``baselines/<key>/``。默认幂等：目标已存在就跳过，除非 ``--overwrite``。

``log_path`` 指向本仓库 ``logs/`` 内的检查点时可直接复制；源文件缺失（例如检查点已随
日志清理删除）的条目以 ``[missing]`` 报告并跳过，``--strict`` 可改为直接报错。

Usage:
  conda activate roborigo_mjlab
  python scripts/sync_baselines.py [--overwrite] [--dry-run] [--strict]
"""

from __future__ import annotations

import argparse

from roborigo_rl_mjlab.baselines import sync_baselines


def main() -> int:
  parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
  parser.add_argument("--overwrite", action="store_true", help="目标已存在时也重新复制")
  parser.add_argument("--dry-run", action="store_true", help="只打印将要执行的动作，不落盘")
  parser.add_argument("--strict", action="store_true", help="源日志缺失时报错退出，而不是跳过")
  args = parser.parse_args()

  try:
    lines = sync_baselines(overwrite=args.overwrite, dry_run=args.dry_run, strict=args.strict)
  except FileNotFoundError as exc:
    print(f"[error] {exc}")
    return 1
  if not lines:
    print("注册表里没有带 log_path 的条目，或全部已同步（用 --overwrite 重新复制）。")
    return 0
  for line in lines:
    print(line)
  missing = sum(line.startswith("[missing]") for line in lines)
  if missing:
    print(f"\n{missing} 条基线的源日志不在本仓库（随迁移携带的 SOTA 权重属于这种情况），已跳过。")
  return 0


if __name__ == "__main__":
  raise SystemExit(main())
