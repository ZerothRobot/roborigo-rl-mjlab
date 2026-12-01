"""Render the active v2 DEFAULT_Q contract from three native-MuJoCo views."""
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("MUJOCO_GL", "egl")
ROOT = Path("/home/zeitvex/roborigo-rl-jax")
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "tools"))

import mujoco
from PIL import Image, ImageDraw
from roborigo_rl_jax import env
from roborigo_rl_jax.sim import build_scene
import render_pose_candidates as pose

OUT = ROOT / "runs/flat-v2pose-v2speed-e8192-12h-control/pose-views"
OUT.mkdir(parents=True, exist_ok=True)
m = build_scene(max_hull_vert=64)
m.vis.global_.offwidth, m.vis.global_.offheight = 900, 900
d = mujoco.MjData(m)
points, com = pose.place_on_floor(m, d, env.DEFAULT_Q)
margin = pose.support_margin(points, com)
renderer = mujoco.Renderer(m, width=900, height=900)
report = {
    "source": "active roborigo_rl_jax.env.DEFAULT_Q",
    "base_height_m": float(d.qpos[2]),
    "com_xyz_m": com.tolist(),
    "support_margin_m": margin,
    "joint_positions_rad": {name: float(env.DEFAULT_Q[i]) for i, name in enumerate(env.DOF)},
    "views": [],
}
for azimuth in (45, 90, 135):
    camera = mujoco.MjvCamera()
    camera.lookat[:] = [com[0], com[1], 0.30]
    camera.distance = 1.25
    camera.azimuth = azimuth
    camera.elevation = -10
    renderer.update_scene(d, camera=camera)
    image = Image.fromarray(renderer.render().copy())
    canvas = Image.new("RGB", (900, 990), (18, 22, 28))
    canvas.paste(image, (0, 90))
    draw = ImageDraw.Draw(canvas)
    draw.text((24, 18), f"v2 DEFAULT_Q | native MuJoCo | azimuth {azimuth} deg", font=pose.font(25, True), fill=(245, 247, 250))
    draw.text((24, 52), f"base={d.qpos[2]:.6f} m | CoM margin={margin * 1000:+.1f} mm", font=pose.font(21), fill=(170, 205, 225))
    name = f"v2-pose-{azimuth}.png"
    canvas.save(OUT / name)
    report["views"].append({"azimuth": azimuth, "file": name})
renderer.close()
(OUT / "pose-report.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, ensure_ascii=False))
