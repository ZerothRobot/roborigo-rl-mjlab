#!/usr/bin/env python3
# Copyright (c) 2026-2027 zh
"""
内容：
    解析 RoboRigo AMP 训练日志，输出各轮次的关键指标（reward、episode 长度、恢复项、
    跟踪误差、终止原因），供阶段核对与最终报告使用。

用法：
    python scripts/summarize_amp_training.py \
        --log logs/amp_recovery_4096x20000.log \
        --output-json logs/amp_recovery_summary.json \
        --output-csv logs/amp_recovery_summary.csv
"""

from __future__ import annotations

import argparse
import csv
import json
import re
from pathlib import Path

ANSI_RE = re.compile(r"\x1b\[[0-9;]*m")
FIELDS = {
    "reward": r"Mean reward:\s*(-?[\d.]+)",
    "episode_length": r"Mean episode length:\s*([\d.]+)",
    "getup_progress": r"Episode_Reward/getup_progress:\s*(-?[\d.]+)",
    "getup_supported": r"Episode_Reward/getup_supported:\s*(-?[\d.]+)",
    "mean_delay_steps": r"Episode_Metrics/mean_delay_steps:\s*([\d.]+)",
    "error_vel_xy": r"Metrics/twist/error_vel_xy:\s*([\d.]+)",
    "error_vel_yaw": r"Metrics/twist/error_vel_yaw:\s*([\d.]+)",
    "termination_base_height": r"Episode_Termination/base_height:\s*([\d.]+)",
    "termination_illegal_contact": r"Episode_Termination/illegal_contact:\s*([\d.]+)",
    "termination_nan": r"Episode_Termination/nan:\s*([\d.]+)",
}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Summarize an RoboRigo AMP training log.")
    parser.add_argument("--log", type=Path, required=True)
    parser.add_argument("--output-json", type=Path, default=None)
    parser.add_argument("--output-csv", type=Path, default=None)
    parser.add_argument(
        "--milestones",
        type=int,
        nargs="*",
        default=(100, 500, 1000, 2000, 3000, 5000, 10000, 15000, 20000),
    )
    return parser.parse_args()


def parse_log(path: Path) -> dict[int, dict[str, float]]:
    text = ANSI_RE.sub("", path.read_text(encoding="utf-8", errors="ignore"))
    blocks = re.split(r"Learning iteration\s+(\d+)/", text)
    rows: dict[int, dict[str, float]] = {}
    for index in range(1, len(blocks), 2):
        iteration = int(blocks[index])
        body = blocks[index + 1][:4000]
        row: dict[str, float] = {}
        for name, pattern in FIELDS.items():
            match = re.search(pattern, body)
            if match is not None:
                row[name] = float(match.group(1))
        if row:
            rows[iteration] = row
    return rows


def main() -> int:
    args = parse_args()
    rows = parse_log(args.log)
    if not rows:
        raise SystemExit(f"No iterations parsed from {args.log}")
    iterations = sorted(rows)
    last = iterations[-1]
    print(f"[summary] log={args.log} iterations={len(rows)} last={last}")
    print(f"{'iter':>6} {'reward':>8} {'length':>8} {'getup_p':>8} {'getup_s':>8} {'delay':>7} {'err_xy':>8} {'err_yaw':>8}")
    selected = sorted(set(args.milestones) | {last})
    for iteration in selected:
        row = rows.get(iteration)
        if row is None:
            continue
        def value(name: str) -> str:
            return f"{row[name]:8.3f}" if name in row else "     n/a"
        print(
            f"{iteration:6d} {value('reward')} {value('episode_length')} "
            f"{value('getup_progress')} {value('getup_supported')} "
            f"{value('mean_delay_steps')} {value('error_vel_xy')} {value('error_vel_yaw')}"
        )

    if args.output_json is not None:
        args.output_json.parent.mkdir(parents=True, exist_ok=True)
        args.output_json.write_text(
            json.dumps({"log": str(args.log), "rows": rows}, indent=2, ensure_ascii=False),
            encoding="utf-8",
        )
        print(f"[summary] json={args.output_json}")
    if args.output_csv is not None:
        args.output_csv.parent.mkdir(parents=True, exist_ok=True)
        columns = ["iteration", *FIELDS.keys()]
        with args.output_csv.open("w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=columns)
            writer.writeheader()
            for iteration in iterations:
                writer.writerow({"iteration": iteration, **rows[iteration]})
        print(f"[summary] csv={args.output_csv}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
