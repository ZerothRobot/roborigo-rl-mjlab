"""Build the browser MuJoCo scene from the native RoboRigo asset.

Run tools/build_roborigo_asset.py with --out viewer/public/robot first. This script
only adds RoboRigo RL JAX's actuation/floor integration and exports renderer metadata and
reference-state initialization poses. The native meshes remain byte-for-byte intact.
"""

from __future__ import annotations

import hashlib
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from roborigo_rl_jax import env  # noqa: E402

OUT = ROOT / "viewer" / "public" / "robot"


def floats(element, key, default):
    return [float(x) for x in element.get(key, default).split()]


def rotate_transpose(quat_xyzw, vectors):
    x, y, z, w = quat_xyzw
    matrix = np.asarray([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
    ])
    return np.asarray(vectors) @ matrix


def pose_from_frame(data, index, margin):
    root_quat = np.asarray(data["root_quat"][index], dtype=np.float64)
    xyzw = root_quat / np.linalg.norm(root_quat)
    wxyz = np.concatenate([xyzw[3:], xyzw[:3]])
    qpos = np.concatenate([[0.0, 0.0, float(data["root_pos"][index, 2]) + margin], wxyz,
                           np.asarray(data["dof_pos"][index], dtype=np.float64)])
    angular_body = rotate_transpose(xyzw, np.asarray(data["root_ang_vel"][index], dtype=np.float64))
    qvel = np.concatenate([np.asarray(data["root_lin_vel"][index], dtype=np.float64), angular_body,
                           np.asarray(data["dof_vel"][index], dtype=np.float64)])
    return {"qpos": qpos.tolist(), "qvel": qvel.tolist()}


def export_starts():
    standing = {
        "label": "Measured standing keyframe",
        "qpos": [0.0, 0.0, float(env.DEFAULT_HEIGHT), 1.0, 0.0, 0.0, 0.0, *env.DEFAULT_Q.tolist()],
        "qvel": np.zeros(6 + env.J).tolist(),
    }
    walking, fallen = [], []
    for path in sorted((ROOT / "data" / "roborigo" / "gait").glob("*.npz")):
        with np.load(path, allow_pickle=False) as data:
            index = len(data["root_pos"]) // 2
            walking.append({"label": path.stem, **pose_from_frame(data, index, 0.01)})
    for path in sorted((ROOT / "data" / "roborigo" / "recovery").glob("*.npz")):
        with np.load(path, allow_pickle=False) as data:
            quat = data["root_quat"]
            not_up = (data["root_pos"][:, 2] <= env.UP_HEIGHT) | (2 * (quat[:, 0] ** 2 + quat[:, 1] ** 2) >= env.UP_TILT)
            indices = np.flatnonzero(not_up)
            if len(indices):
                index = int(indices[min(len(indices) // 3, len(indices) - 1)])
                fallen.append({"label": path.stem, **pose_from_frame(data, index, 0.03)})
    if not walking or not fallen:
        raise ValueError("both gait and recovery reference clips are required")
    return {"standing": standing, "walking": walking, "fallen": fallen}


def main():
    source = OUT / "roborigo.xml"
    if not source.exists():
        raise FileNotFoundError(f"{source} is missing; run tools/build_roborigo_asset.py --out viewer/public/robot first")
    tree = ET.parse(source)
    root = tree.getroot()
    root.set("model", "roborigo_rl_jax")
    root.find("compiler").set("meshdir", "meshes")
    option = root.find("option")
    if option is None:
        option = ET.Element("option")
        root.insert(0, option)
    for key, value in {"timestep": str(env.SIM_DT), "gravity": "0 0 -9.81", "integrator": "implicitfast",
                       "cone": "pyramidal", "iterations": "10", "ls_iterations": "20", "ccd_iterations": "50"}.items():
        option.set(key, value)

    for tag in ("sensor", "actuator"):
        for element in list(root.findall(tag)):
            root.remove(element)
    for i, name in enumerate(env.DOF):
        joint = root.find(f".//joint[@name='{name}_joint']")
        if joint is None:
            raise ValueError(f"missing joint {name}_joint")
        joint.set("armature", f"{float(env.ARMATURE[i]):.9g}")
        joint.set("damping", "0")
        joint.set("frictionloss", "0")

    mesh_files = {mesh.get("name"): mesh.get("file") for mesh in root.findall("./asset/mesh")}
    visuals, collisions = [], []

    def visit(body):
        body_name = body.get("name")
        for geom in body.findall("geom"):
            name = geom.get("name", "")
            is_visual = name.endswith("_visual_0")
            is_collision = name.endswith("_collision")
            if not (is_visual or is_collision):
                continue
            if is_collision:
                foot = body_name in ("left_ankle_roll_link", "right_ankle_roll_link")
                geom.set("contype", "1")
                geom.set("conaffinity", "1")
                geom.set("group", "1")
                geom.set("condim", "3" if foot else "1")
                if foot:
                    geom.set("priority", "1")
                    geom.set("friction", "1 0.005 0.0001")
            record = {
                "name": name,
                "body": body_name,
                "mesh": "meshes/" + mesh_files[geom.get("mesh")],
                "position": floats(geom, "pos", "0 0 0"),
                "quaternion": floats(geom, "quat", "1 0 0 0"),
                "rgba": floats(geom, "rgba", "0.698039 0.698039 0.698039 1"),
            }
            (visuals if is_visual else collisions).append(record)
        for child in body.findall("body"):
            visit(child)

    world = root.find("worldbody")
    for body in world.findall("body"):
        visit(body)
    if len(visuals) != 22 or len(collisions) != 22:
        raise ValueError(f"expected 22 visual and 22 collision geoms, got {len(visuals)} / {len(collisions)}")
    floor = ET.Element("geom", {"name": "floor", "type": "plane", "pos": "0 0 0", "size": "0 0 0.01",
                                "condim": "3", "friction": "1 0.005 0.0001", "rgba": "0.12 0.15 0.17 1"})
    world.insert(0, floor)

    actuator = ET.Element("actuator")
    for i, name in enumerate(env.DOF):
        ET.SubElement(actuator, "general", {
            "name": name,
            "joint": f"{name}_joint",
            "dyntype": "none",
            "gaintype": "fixed",
            "biastype": "affine",
            "gainprm": f"{float(env.KP[i]):.9g}",
            "biasprm": f"0 {-float(env.KP[i]):.9g} {-float(env.KD[i]):.9g}",
            "ctrllimited": "false",
            "forcelimited": "true",
            "forcerange": f"{-float(env.EFFORT[i]):.9g} {float(env.EFFORT[i]):.9g}",
        })
    root.append(actuator)
    ET.indent(tree, space="  ")
    tree.write(OUT / "scene.xml", encoding="utf-8", xml_declaration=True)

    mesh_hashes = {}
    for path in sorted((OUT / "meshes").glob("*.STL")):
        mesh_hashes[path.name] = hashlib.sha256(path.read_bytes()).hexdigest()
    manifest = {
        "format": "roborigo-browser-scene-v1",
        "scene": "scene.xml",
        "rootBody": "base_link",
        "rootHeight": float(env.DEFAULT_HEIGHT),
        "physics": {"timestep": env.SIM_DT, "decimation": env.DECIMATION, "controlDt": env.DT,
                    "integrator": "implicitfast", "cone": "pyramidal", "solverIterations": 10,
                    "lineSearchIterations": 20, "ccdIterations": 50},
        "observation": {"frameDim": env.FRAME_DIM, "history": env.HIST, "inputDim": env.OBS_DIM,
                        "layout": ["gyro_3", "projected_gravity_3", "body_command_3", "gait_phase_2", "q_minus_default_21", "qd_21", "last_action_21"],
                        "qdScale": 1.0, "headingKp": env.HEADING_K,
                        "wzClip": env.CMD_RANGE[2].tolist(),
                        "gait": {"period": env.GAIT_PERIOD, "offsets": env.GAIT_OFFSETS.tolist(), "stanceRatio": env.GAIT_STANCE}},
        "commandRanges": {"vx": env.CMD_RANGE[0].tolist(), "vy": env.CMD_RANGE[1].tolist(), "wz": env.CMD_RANGE[2].tolist()},
        "joints": list(env.DOF),
        "defaultQ": env.DEFAULT_Q.tolist(),
        "actionScale": env.ACTION_SCALE.tolist(),
        "kp": env.KP.tolist(),
        "kd": env.KD.tolist(),
        "effort": env.EFFORT.tolist(),
        "ratedEffort": env.RATED_EFFORT.tolist(),
        "peakSpeed": env.PEAK_SPEED.tolist(),
        "ratedSpeed": env.RATED_SPEED.tolist(),
        "noLoadSpeed": env.NO_LOAD_SPEED.tolist(),
        # Soft panel/reference limit: rated output speed, with the URDF's lower 12 rad/s ankle limit retained.
        "velocityLimit": env.VELOCITY_LIMIT.tolist(),
        "limitSources": {"torque": "Peak through 100 rpm, linear to zero at output-side no-load speed; 10/25 N.m module table",
                         "velocity": "Rated 120 rpm; ankles retain the lower URDF 12 rad/s reference"},
        "frictionStatic": env.FS.tolist(),
        "frictionDynamic": env.FD.tolist(),
        "frictionVelocity": env.VA,
        "pushRoot": list(env.PUSH_ROOT),
        "visuals": visuals,
        "collisions": collisions,
        "meshSha256": mesh_hashes,
        "starts": export_starts(),
    }
    (OUT / "assets.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"scene": str(OUT / "scene.xml"), "visuals": len(visuals), "collisions": len(collisions),
                      "meshes": len(mesh_hashes), "walkingStarts": len(manifest["starts"]["walking"]),
                      "fallenStarts": len(manifest["starts"]["fallen"])}, indent=2))


if __name__ == "__main__":
    main()
