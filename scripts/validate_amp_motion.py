"""Validate Roborigo AMP motion npz files before training.

Checks metadata, shapes, finite values, quaternion norms, joint limits and the
joint_vel/fps consistency. Missing ``joint_names``/``body_names`` is an error by
default so foreign-robot data (e.g. the archived Edu3 recovery clips) cannot be
silently mixed into Roborigo training.

Usage:
    python scripts/validate_amp_motion.py \
        src/roborigo_rl_mjlab/assets/motions/roborigo/amp_omni_20261023 \
        src/roborigo_rl_mjlab/assets/motions/roborigo/amp_recovery_roborigo_20261023
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import mujoco
import numpy as np

DEFAULT_XML = (
    Path(__file__).resolve().parents[1]
    / "src/roborigo_rl_mjlab/assets/robots/roborigo/mjcf/roborigo.xml"
)
REQUIRED_KEYS = (
    "fps",
    "joint_pos",
    "joint_vel",
    "body_pos_w",
    "body_quat_w",
    "body_lin_vel_w",
    "body_ang_vel_w",
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Validate Roborigo AMP npz motion files.")
    parser.add_argument("paths", nargs="+", type=Path, help="npz 文件或目录")
    parser.add_argument("--robot-xml", type=Path, default=DEFAULT_XML)
    parser.add_argument("--allow-missing-names", action="store_true")
    parser.add_argument("--max-root-z", type=float, default=0.80, help="根节点最高高度")
    parser.add_argument("--joint-vel-tolerance", type=float, default=1e-3)
    return parser.parse_args()


def collect(paths: list[Path]) -> list[Path]:
    files: list[Path] = []
    for path in paths:
        if path.is_dir():
            files.extend(sorted(path.glob("*.npz")))
        elif path.is_file():
            files.append(path)
        else:
            raise FileNotFoundError(path)
    return files


def expected_names(xml_path: Path) -> tuple[list[str], list[str], np.ndarray, np.ndarray]:
    model = mujoco.MjModel.from_xml_path(str(xml_path))
    joints = [
        mujoco.mj_id2name(model, mujoco.mjtObj.mjOBJ_JOINT, i)
        for i in range(model.njnt)
        if int(model.jnt_type[i]) != int(mujoco.mjtJoint.mjJNT_FREE)
    ]
    bodies = [
        mujoco.mj_id2name(model, mujoco.mjtObj.mjOBJ_BODY, i)
        for i in range(1, model.nbody)
    ]
    lower = np.array([
        model.jnt_range[mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_JOINT, n)][0]
        for n in joints
    ])
    upper = np.array([
        model.jnt_range[mujoco.mj_name2id(model, mujoco.mjtObj.mjOBJ_JOINT, n)][1]
        for n in joints
    ])
    return joints, bodies, lower, upper


def validate(
    path: Path,
    joints: list[str],
    bodies: list[str],
    lower: np.ndarray,
    upper: np.ndarray,
    allow_missing_names: bool,
    max_root_z: float,
    joint_vel_tolerance: float,
) -> list[str]:
    errors: list[str] = []
    data = np.load(path, allow_pickle=True)
    missing = [key for key in REQUIRED_KEYS if key not in data]
    if missing:
        return [f"missing keys {missing}"]
    fps = float(np.asarray(data["fps"]).reshape(-1)[0])
    if not np.isfinite(fps) or fps <= 0.0:
        errors.append(f"invalid fps {fps}")
        return errors

    joint_pos = np.asarray(data["joint_pos"], dtype=np.float64)
    joint_vel = np.asarray(data["joint_vel"], dtype=np.float64)
    body_pos = np.asarray(data["body_pos_w"], dtype=np.float64)
    body_quat = np.asarray(data["body_quat_w"], dtype=np.float64)
    body_lin = np.asarray(data["body_lin_vel_w"], dtype=np.float64)
    body_ang = np.asarray(data["body_ang_vel_w"], dtype=np.float64)

    if joint_pos.ndim != 2 or joint_pos.shape[1] != len(joints):
        errors.append(f"joint_pos shape {joint_pos.shape}, expected (T, {len(joints)})")
    if joint_vel.shape != joint_pos.shape:
        errors.append(f"joint_vel shape {joint_vel.shape} != joint_pos shape {joint_pos.shape}")
    if body_pos.ndim != 3 or body_pos.shape[2] != 3:
        errors.append(f"body_pos_w shape {body_pos.shape}")
    for name, array in (
        ("joint_pos", joint_pos),
        ("joint_vel", joint_vel),
        ("body_pos_w", body_pos),
        ("body_quat_w", body_quat),
        ("body_lin_vel_w", body_lin),
        ("body_ang_vel_w", body_ang),
    ):
        if not np.isfinite(array).all():
            errors.append(f"{name} contains non-finite values")

    if body_quat.shape[:2] != body_pos.shape[:2] or body_quat.shape[2] != 4:
        errors.append(f"body_quat_w shape {body_quat.shape}")
    else:
        norms = np.linalg.norm(body_quat, axis=-1)
        if float(np.abs(norms - 1.0).max()) > 1e-3:
            errors.append(f"quaternion norm deviation {float(np.abs(norms - 1.0).max()):.2e}")

    if not allow_missing_names:
        if "joint_names" not in data:
            errors.append("missing joint_names")
        else:
            names = [str(value) for value in data["joint_names"]]
            if names != joints:
                errors.append("joint_names do not match Roborigo order")
        if "body_names" not in data:
            errors.append("missing body_names")
        else:
            names = [str(value) for value in data["body_names"]]
            unknown = [name for name in names if name not in bodies]
            if unknown:
                errors.append(f"body_names not in Roborigo model: {unknown[:3]}")

    if joint_pos.ndim == 2 and joint_pos.shape[1] == len(joints) and len(joint_pos) > 1:
        if np.any(joint_pos < lower - 1e-3) or np.any(joint_pos > upper + 1e-3):
            errors.append("joint_pos outside Roborigo joint limits")
        expected_vel = np.gradient(joint_pos, 1.0 / fps, axis=0)
        residual = float(np.abs(joint_vel - expected_vel).max())
        if residual > joint_vel_tolerance:
            errors.append(f"joint_vel does not match gradient(joint_pos, 1/fps): {residual:.2e}")

    if body_pos.ndim == 3 and len(body_pos):
        root_z = body_pos[:, 0, 2]
        if float(root_z.max()) > max_root_z:
            errors.append(f"root z max {float(root_z.max()):.3f} > {max_root_z:.3f}")
        if float(root_z.min()) < -0.05:
            errors.append(f"root z min {float(root_z.min()):.3f} < -0.05")

    return errors


def main() -> int:
    args = parse_args()
    joints, bodies, lower, upper = expected_names(args.robot_xml.resolve())
    files = collect([path.expanduser().resolve() for path in args.paths])
    if not files:
        print("[validate] no npz files found")
        return 1
    failures = 0
    for path in files:
        errors = validate(
            path,
            joints,
            bodies,
            lower,
            upper,
            args.allow_missing_names,
            args.max_root_z,
            args.joint_vel_tolerance,
        )
        status = "OK" if not errors else "FAIL"
        print(f"[validate] {status:4s} {path.name}")
        for error in errors:
            print(f"           - {error}")
        failures += bool(errors)
    print(f"[validate] files={len(files)} failures={failures}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
