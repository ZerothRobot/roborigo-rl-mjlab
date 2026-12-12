"""Render selectable standing-pose candidates with the authoritative RoboRigo meshes.

This tool never changes env.DEFAULT_Q. It places each candidate exactly on the floor, measures its
whole-body CoM support margin, and writes two-view portraits plus one labeled contact sheet.
"""
from __future__ import annotations

import argparse
import json
import os

os.environ.setdefault("MUJOCO_GL", "egl")

import mujoco
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from roborigo_rl_jax import env
from roborigo_rl_jax.sim import build_scene, native_hull_vertices


def named_pose(**updates):
    q = env.DEFAULT_Q.astype(np.float64).copy()
    for name, value in updates.items():
        q[env.DOF.index(name)] = value
    return q


def leg_pose(q, knee, thigh, ankle):
    for side, sign in (("left", 1.0), ("right", -1.0)):
        q[env.DOF.index(f"{side}_knee")] = sign * knee
        q[env.DOF.index(f"{side}_thigh_pitch")] = -sign * thigh
        q[env.DOF.index(f"{side}_ankle_pitch")] = -sign * ankle
    return q


def arm_pose(q, elbow=0.12, pitch=0.0):
    for side, sign in (("left", 1.0), ("right", -1.0)):
        q[env.DOF.index(f"{side}_elbow_pitch")] = sign * elbow
        q[env.DOF.index(f"{side}_arm_pitch")] = -sign * pitch
    return q


def candidates():
    a = env.DEFAULT_Q.astype(np.float64).copy()
    b = arm_pose(named_pose())
    c = leg_pose(arm_pose(named_pose()), knee=0.22, thigh=0.07, ankle=0.15)
    d = leg_pose(arm_pose(named_pose()), knee=0.12, thigh=0.04, ankle=0.08)
    e = np.zeros(env.J, np.float64)
    return {
        "A_current": (a, "current arms / knee 0.30 rad"),
        "B_relaxed_arms": (b, "elbow 0.12 / knee 0.30 rad"),
        "C_balanced": (c, "elbow 0.12 / knee 0.22 rad"),
        "D_upright": (d, "elbow 0.12 / knee 0.12 rad"),
        "E_all_zero": (e, "all joints zero / knees and elbows at hard limits"),
    }


def foot_points(m, d):
    points = []
    for g in range(m.ngeom):
        name = mujoco.mj_id2name(m, mujoco.mjtObj.mjOBJ_GEOM, g) or ""
        if "foot" not in name or "collision" not in name:
            continue
        if m.geom_type[g] != mujoco.mjtGeom.mjGEOM_MESH:
            raise ValueError(f"Expected a mesh foot collider, got {name}")
        local = native_hull_vertices(m, int(m.geom_dataid[g])).astype(np.float64)
        points.append(local @ d.geom_xmat[g].reshape(3, 3).T + d.geom_xpos[g])
    if not points:
        raise ValueError("No foot collision meshes found")
    return np.concatenate(points)


def support_margin(points, com):
    xy = points[:, :2]
    try:
        from scipy.spatial import ConvexHull

        hull = ConvexHull(xy)
        equations = hull.equations
        return float(np.min(-(equations[:, :2] @ com[:2] + equations[:, 2]) / np.linalg.norm(equations[:, :2], axis=1)))
    except Exception:
        lo, hi = xy.min(axis=0), xy.max(axis=0)
        return float(min(com[0] - lo[0], hi[0] - com[0], com[1] - lo[1], hi[1] - com[1]))


def place_on_floor(m, d, q):
    d.qpos[:] = 0
    d.qpos[2] = 0.5
    d.qpos[3] = 1.0
    d.qpos[7:7 + env.J] = q
    mujoco.mj_forward(m, d)
    min_z = float(foot_points(m, d)[:, 2].min())
    d.qpos[2] -= min_z
    mujoco.mj_forward(m, d)
    points = foot_points(m, d)
    root = mujoco.mj_name2id(m, mujoco.mjtObj.mjOBJ_BODY, "robot_base_link")
    com = np.asarray(d.subtree_com[root]).copy()
    return points, com


def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    path = os.path.join("/usr/share/fonts/truetype/dejavu", name)
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def render_views(m, d, com):
    renderer = mujoco.Renderer(m, width=600, height=600)
    views = []
    for azimuth in (45, 135):
        camera = mujoco.MjvCamera()
        camera.lookat[:] = [com[0], com[1], 0.30]
        camera.distance = 1.18
        camera.azimuth = azimuth
        camera.elevation = -10
        renderer.update_scene(d, camera=camera)
        views.append(Image.fromarray(renderer.render().copy()))
    renderer.close()
    return views


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True)
    args = parser.parse_args()
    os.makedirs(args.output, exist_ok=True)
    m = build_scene(max_hull_vert=64)
    m.vis.global_.offwidth, m.vis.global_.offheight = 600, 600
    d = mujoco.MjData(m)
    reports, tiles = {}, []
    for name, (q, description) in candidates().items():
        points, com = place_on_floor(m, d, q)
        margin = support_margin(points, com)
        report = {
            "description": description,
            "base_height_m": float(d.qpos[2]),
            "com_xyz_m": com.tolist(),
            "support_margin_m": margin,
            "joint_positions_rad": {joint: float(q[i]) for i, joint in enumerate(env.DOF)},
        }
        reports[name] = report
        views = render_views(m, d, com)
        tile = Image.new("RGB", (1200, 700), (20, 24, 30))
        tile.paste(views[0], (0, 100))
        tile.paste(views[1], (600, 100))
        draw = ImageDraw.Draw(tile)
        draw.text((20, 14), name, font=font(30, True), fill=(245, 247, 250))
        draw.text((20, 53), description, font=font(22), fill=(170, 200, 220))
        draw.text((20, 650), f"base={d.qpos[2]:.4f} m   CoM margin={margin * 1000:+.1f} mm   views: front-quarter / side-quarter",
                  font=font(20), fill=(220, 225, 230))
        tile.save(os.path.join(args.output, f"{name}.png"))
        tiles.append(tile)
    sheet = Image.new("RGB", (3600, 1460), (12, 15, 20))
    draw = ImageDraw.Draw(sheet)
    draw.text((20, 12), "RoboRigo default-pose candidates (native collision placement, no dynamics)",
              font=font(30, True), fill=(255, 255, 255))
    for i, tile in enumerate(tiles):
        sheet.paste(tile, ((i % 3) * 1200, 60 + (i // 3) * 700))
    draw.text((2420, 850), "Selection note", font=font(30, True), fill=(245, 247, 250))
    notes = ["B isolates the arm change.", "C keeps moderate knee compliance.", "D maximizes static support margin here.",
             "E is a geometric reference only:", "knees and elbows start at hard limits", "and outside the 90% soft-limit band."]
    for i, line in enumerate(notes):
        draw.text((2420, 910 + i * 42), line, font=font(22), fill=(190, 210, 225))
    sheet.save(os.path.join(args.output, "pose_candidates.png"))
    with open(os.path.join(args.output, "pose_candidates.json"), "w", encoding="utf-8") as f:
        json.dump(reports, f, indent=2)
    for name, report in reports.items():
        print(name, f"base={report['base_height_m']:.6f}", f"margin={report['support_margin_m']:.6f}",
              f"com={np.round(report['com_xyz_m'], 6).tolist()}")


if __name__ == "__main__":
    main()
