"""Render training-log curves as standalone SVG files using the Python standard library."""

from __future__ import annotations

import argparse
import html
import json
import math
from pathlib import Path


METRICS = (
    ("reward", "Reward", "#2563eb"),
    ("rew_track_lin", "Linear tracking", "#059669"),
    ("rew_track_ang", "Angular tracking", "#0d9488"),
    ("up_frac", "Upright fraction", "#7c3aed"),
    ("fell", "Fall fraction", "#dc2626"),
    ("_wall_hours", "Elapsed wall time (h)", "#ea580c"),
)
TERRAIN_COLORS = ("#2563eb", "#dc2626", "#059669", "#7c3aed", "#ea580c", "#0891b2", "#db2777")


def load_timeline(paths: list[Path]) -> list[dict]:
    timeline: list[dict] = []
    for path in paths:
        rows = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
        rows = [row for row in rows if math.isfinite(float(row.get("it", 0)))]
        rows.sort(key=lambda row: int(row["it"]))
        if not rows:
            continue
        first_it = int(rows[0]["it"])
        prior = [row for row in timeline if int(row["it"]) < first_it]
        offset = max((float(row["_wall_total"]) for row in prior), default=0.0)
        for row in rows:
            row["_wall_total"] = offset + float(row.get("wall_s", 0.0))
            row["_wall_hours"] = row["_wall_total"] / 3600.0
        timeline = prior + rows
    return sorted(timeline, key=lambda row: int(row["it"]))


def smooth(values: list[float], window: int = 9) -> list[float]:
    result = []
    for index in range(len(values)):
        chunk = values[max(0, index - window + 1) : index + 1]
        result.append(sum(chunk) / len(chunk))
    return result


def scale(value: float, low: float, high: float, start: float, length: float) -> float:
    if high <= low:
        return start + length / 2
    return start + (value - low) * length / (high - low)


def panel(rows: list[dict], key: str, label: str, color: str, box: tuple[float, float, float, float], selected: int) -> str:
    x0, y0, width, height = box
    left, top = x0 + 66, y0 + 40
    plot_w, plot_h = width - 88, height - 82
    points = [(int(row["it"]), float(row[key])) for row in rows if key in row and math.isfinite(float(row[key]))]
    if not points:
        return ""
    xs = [point[0] for point in points]
    ys = [point[1] for point in points]
    xmin, xmax = min(xs), max(xs)
    ymin, ymax = min(ys), max(ys)
    padding = max((ymax - ymin) * 0.08, 1e-6)
    ymin, ymax = ymin - padding, ymax + padding
    trend = smooth(ys)
    out = [
        f'<text x="{left}" y="{y0 + 20}" class="panel-title">{html.escape(label)}</text>',
        f'<rect x="{left}" y="{top}" width="{plot_w}" height="{plot_h}" class="plot-bg"/>',
    ]
    for index in range(5):
        fraction = index / 4
        y = top + plot_h * fraction
        value = ymax - (ymax - ymin) * fraction
        out.append(f'<line x1="{left}" y1="{y:.2f}" x2="{left + plot_w}" y2="{y:.2f}" class="grid"/>')
        out.append(f'<text x="{left - 8}" y="{y + 4:.2f}" class="tick" text-anchor="end">{value:.3g}</text>')
    for fraction in (0, 0.5, 1):
        x = left + plot_w * fraction
        value = xmin + (xmax - xmin) * fraction
        out.append(f'<text x="{x:.2f}" y="{top + plot_h + 22}" class="tick" text-anchor="middle">{value:,.0f}</text>')
    if xmin <= selected <= xmax:
        selected_x = scale(selected, xmin, xmax, left, plot_w)
        out.append(f'<line x1="{selected_x:.2f}" y1="{top}" x2="{selected_x:.2f}" y2="{top + plot_h}" class="selected"/>')
    raw = " ".join(f"{scale(x, xmin, xmax, left, plot_w):.2f},{scale(y, ymin, ymax, top + plot_h, -plot_h):.2f}" for x, y in points)
    averaged = " ".join(
        f"{scale(x, xmin, xmax, left, plot_w):.2f},{scale(y, ymin, ymax, top + plot_h, -plot_h):.2f}"
        for x, y in zip(xs, trend)
    )
    out.append(f'<polyline points="{raw}" fill="none" stroke="{color}" stroke-width="1" opacity="0.20"/>')
    out.append(f'<polyline points="{averaged}" fill="none" stroke="{color}" stroke-width="2.2"/>')
    return "\n".join(out)


def svg_document(title: str, subtitle: str, body: str, width: int, height: int) -> str:
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
<style>
  text {{ font-family: Inter, Segoe UI, Arial, sans-serif; fill: #172033; }}
  .title {{ font-size: 26px; font-weight: 700; }}
  .subtitle {{ font-size: 14px; fill: #566176; }}
  .panel-title {{ font-size: 15px; font-weight: 600; }}
  .tick {{ font-size: 11px; fill: #687386; }}
  .plot-bg {{ fill: #f8fafc; stroke: #dbe2ec; }}
  .grid {{ stroke: #e2e8f0; stroke-width: 1; }}
  .selected {{ stroke: #111827; stroke-width: 1.5; stroke-dasharray: 6 4; }}
</style>
<rect width="100%" height="100%" fill="white"/>
<text x="32" y="38" class="title">{html.escape(title)}</text>
<text x="32" y="64" class="subtitle">{html.escape(subtitle)}</text>
{body}
</svg>
'''


def render_overview(rows: list[dict], selected: int, title: str, output: Path) -> None:
    selected_row = min(rows, key=lambda row: abs(int(row["it"]) - selected))
    subtitle = (
        f"Iteration {int(selected_row['it']):,} | cumulative wall time {float(selected_row['_wall_total']) / 60:.2f} min | "
        f"environment steps {float(selected_row.get('env_steps', 0)):,.0f} | dashed line: selected checkpoint"
    )
    width, height = 1600, 920
    panel_w, panel_h = 520, 390
    body = []
    for index, (key, label, color) in enumerate(METRICS):
        x = 10 + (index % 3) * panel_w
        y = 82 + (index // 3) * panel_h
        body.append(panel(rows, key, label, color, (x, y, panel_w, panel_h), selected))
    output.write_text(svg_document(title, subtitle, "\n".join(body), width, height), encoding="utf-8")


def render_terrain(rows: list[dict], selected: int, title: str, output: Path) -> None:
    keys = sorted({key for row in rows for key in row if key.startswith("terrain_type_")})
    if not keys:
        return
    width, height = 1600, 620
    left, top, plot_w, plot_h = 90, 120, 1450, 400
    xs = [int(row["it"]) for row in rows]
    xmin, xmax = min(xs), max(xs)
    max_level = max(float(row.get(key, 0)) for row in rows for key in keys)
    max_level = max(max_level, 1.0)
    body = [f'<rect x="{left}" y="{top}" width="{plot_w}" height="{plot_h}" class="plot-bg"/>']
    for level in range(int(max_level) + 1):
        y = scale(level, 0, max_level, top + plot_h, -plot_h)
        body.append(f'<line x1="{left}" y1="{y:.2f}" x2="{left + plot_w}" y2="{y:.2f}" class="grid"/>')
        body.append(f'<text x="{left - 12}" y="{y + 4:.2f}" class="tick" text-anchor="end">L{level}</text>')
    for fraction in (0, 0.25, 0.5, 0.75, 1):
        x = left + plot_w * fraction
        body.append(f'<text x="{x:.2f}" y="{top + plot_h + 26}" class="tick" text-anchor="middle">{xmin + (xmax - xmin) * fraction:,.0f}</text>')
    selected_x = scale(selected, xmin, xmax, left, plot_w)
    body.append(f'<line x1="{selected_x:.2f}" y1="{top}" x2="{selected_x:.2f}" y2="{top + plot_h}" class="selected"/>')
    for index, key in enumerate(keys):
        color = TERRAIN_COLORS[index % len(TERRAIN_COLORS)]
        points = " ".join(
            f"{scale(int(row['it']), xmin, xmax, left, plot_w):.2f},{scale(float(row.get(key, 0)), 0, max_level, top + plot_h, -plot_h):.2f}"
            for row in rows
        )
        label = key.removeprefix("terrain_type_")
        body.append(f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="2"/>')
        legend_x = 90 + index * 205
        body.append(f'<line x1="{legend_x}" y1="560" x2="{legend_x + 24}" y2="560" stroke="{color}" stroke-width="3"/>')
        body.append(f'<text x="{legend_x + 32}" y="565" class="tick">{html.escape(label)}</text>')
    subtitle = f"Per-terrain curriculum level; iteration {selected:,} is marked with a dashed line"
    output.write_text(svg_document(title, subtitle, "\n".join(body), width, height), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--log", type=Path, action="append", required=True, help="Training log; repeat for consecutive segments")
    parser.add_argument("--selected", type=int, required=True)
    parser.add_argument("--title", required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--terrain-output", type=Path)
    args = parser.parse_args()
    rows = load_timeline(args.log)
    if not rows:
        raise SystemExit("No training records found")
    render_overview(rows, args.selected, args.title, args.output)
    if args.terrain_output:
        render_terrain(rows, args.selected, args.title + " — terrain curriculum", args.terrain_output)
    selected_row = min(rows, key=lambda row: abs(int(row["it"]) - args.selected))
    print(json.dumps({
        "records": len(rows),
        "selected_it": int(selected_row["it"]),
        "selected_wall_s": float(selected_row["_wall_total"]),
        "selected_wall_min": float(selected_row["_wall_total"]) / 60,
        "selected_env_steps": float(selected_row.get("env_steps", 0)),
        "output": str(args.output),
        "terrain_output": str(args.terrain_output) if args.terrain_output else None,
    }, indent=2))


if __name__ == "__main__":
    main()
