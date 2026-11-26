"""Convert RoboRigo canonical motion NPZ files to RoboRigo RL JAX's 50 Hz clip contract.

Input fields: fps, joint_names, body_names, joint_pos/vel, body_pos_w, body_quat_w (wxyz), body_lin_vel_w and body_ang_vel_w.
Output fields: fps, root_pos, root_quat (xyzw), root_lin_vel, root_ang_vel (world), dof_pos and dof_vel in env.DOF order.
Only array format, joint order, root selection and time resampling are changed; no motion is retargeted here. Integer-rate sources are
sampled exactly. Other rates use timestamped linear interpolation, with sign-continuous normalized quaternion lerp (nlerp).
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from roborigo_rl_jax import env  # noqa: E402


def convert(path: Path, out: Path, root_name: str, target_fps: int) -> dict:
    with np.load(path, allow_pickle=False) as d:
        fps = float(d["fps"])
        n = len(d["joint_pos"])
        if not np.isfinite(fps) or fps <= 0 or n < 2:
            raise ValueError(f"{path}: invalid fps={fps} or frame count={n}")
        ratio = fps / target_fps
        stride = int(round(ratio))
        exact = stride >= 1 and np.isclose(ratio, stride)
        times = np.arange(n, dtype=np.float64) / fps
        idx = np.arange(0, n, stride) if exact else None
        target_times = None if exact else np.arange(0.0, times[-1], 1.0 / target_fps)

        def values(a):
            a = np.asarray(a, np.float64)
            if exact:
                return a[idx]
            return np.stack([np.interp(target_times, times, a[:, j]) for j in range(a.shape[1])], axis=-1)

        joint_names = [str(x).removesuffix("_joint") for x in d["joint_names"]]
        body_names = [str(x) for x in d["body_names"]]
        if set(joint_names) != set(env.DOF) or len(joint_names) != env.J:
            raise ValueError(f"{path}: joint set differs from env.DOF")
        if root_name not in body_names:
            raise ValueError(f"{path}: no root body {root_name}; bodies={body_names}")
        order = [joint_names.index(name) for name in env.DOF]
        root = body_names.index(root_name)
        quat = np.asarray(d["body_quat_w"][:, root], np.float64)
        norms = np.linalg.norm(quat, axis=-1)
        if not np.all(np.isfinite(quat)) or np.min(norms) < 1e-8:
            raise ValueError(f"{path}: invalid root quaternion")
        quat /= norms[:, None]
        for i in range(1, len(quat)):  # choose the short arc before any interpolation
            if np.dot(quat[i - 1], quat[i]) < 0:
                quat[i] *= -1
        if exact:
            quat = quat[idx]
        else:
            j = np.clip(np.searchsorted(times, target_times, side="right") - 1, 0, n - 2)
            alpha = ((target_times - times[j]) / (times[j + 1] - times[j]))[:, None]
            quat = quat[j] * (1 - alpha) + quat[j + 1] * alpha
            quat /= np.linalg.norm(quat, axis=-1)[:, None]
        result = {
            "fps": np.asarray(target_fps, np.int64),
            "root_pos": np.asarray(values(d["body_pos_w"][:, root]), np.float32),
            "root_quat": np.asarray(quat[:, [1, 2, 3, 0]], np.float32),
            "root_lin_vel": np.asarray(values(d["body_lin_vel_w"][:, root]), np.float32),
            "root_ang_vel": np.asarray(values(d["body_ang_vel_w"][:, root]), np.float32),
            "dof_pos": np.asarray(values(d["joint_pos"][:, order]), np.float32),
            "dof_vel": np.asarray(values(d["joint_vel"][:, order]), np.float32),
        }
    for key, value in result.items():
        if key != "fps" and not np.isfinite(value).all():
            raise ValueError(f"{path}: non-finite values in {key}")
    out.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(out, **result)
    frames = len(result["root_pos"])
    return {"file": out.name, "source": str(path), "source_fps": fps, "resampling": "exact" if exact else "interpolated",
            "frames": frames, "seconds": frames / target_fps, "root_z_min": float(result["root_pos"][:, 2].min()),
            "root_z_max": float(result["root_pos"][:, 2].max()),
            "speed_xy_max": float(np.linalg.norm(result["root_lin_vel"][:, :2], axis=-1).max())}


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("source", type=Path, help="directory of canonical RoboRigo NPZ clips")
    p.add_argument("out", type=Path, help="output directory of RoboRigo RL JAX NPZ clips")
    p.add_argument("--root", default="base_link")
    p.add_argument("--fps", type=int, default=50)
    args = p.parse_args()
    files = sorted(args.source.glob("*.npz"))
    if not files:
        raise FileNotFoundError(f"no NPZ clips in {args.source}")
    report = [convert(f, args.out / f.name, args.root, args.fps) for f in files]
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "conversion_report.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"clips": len(report), "frames": sum(x["frames"] for x in report),
                      "seconds": sum(x["seconds"] for x in report), "out": str(args.out)}, indent=2))


if __name__ == "__main__":
    main()
