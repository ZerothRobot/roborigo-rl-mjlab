"""Build rough's training MJCF from the authoritative Roborigo URDF.

The source meshes are copied byte-for-byte into the established link_N asset
names. Body names, foot sites, collision filters and actuator integration keep
the simulator contract; mass, inertia, joint origins, axes and limits come from
the URDF. The default base height is recomputed from the two sole meshes at the
training default pose. NumPy is the only build dependency; tests compile and
validate the resulting MJCF with MuJoCo.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import shutil
import struct
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_Q = {
    "left_thigh_pitch": -0.10, "left_thigh_roll": -0.02, "left_knee": 0.30,
    "left_ankle_pitch": -0.20, "left_ankle_roll": 0.025,
    "right_thigh_pitch": 0.10, "right_thigh_roll": 0.02, "right_knee": -0.30,
    "right_ankle_pitch": 0.20, "right_ankle_roll": -0.025,
    "left_arm_pitch": -0.15, "left_arm_roll": 0.05, "left_elbow_pitch": 0.60,
    "right_arm_pitch": 0.15, "right_arm_roll": -0.05, "right_elbow_pitch": -0.60,
}


def vec(value: str | None) -> np.ndarray:
    return np.asarray([float(x) for x in (value or "0 0 0").split()], dtype=np.float64)


def canonical(name: str) -> str:
    name = name.lower()
    return "left_arm_roll_link" if name == "left_arm_roll_joint_link" else name


def rpy_mat(rpy: np.ndarray) -> np.ndarray:
    r, p, y = rpy
    rx = np.array([[1, 0, 0], [0, math.cos(r), -math.sin(r)], [0, math.sin(r), math.cos(r)]])
    ry = np.array([[math.cos(p), 0, math.sin(p)], [0, 1, 0], [-math.sin(p), 0, math.cos(p)]])
    rz = np.array([[math.cos(y), -math.sin(y), 0], [math.sin(y), math.cos(y), 0], [0, 0, 1]])
    return rz @ ry @ rx


def axis_mat(axis: np.ndarray, angle: float) -> np.ndarray:
    axis = axis / np.linalg.norm(axis)
    x, y, z = axis
    c, s, k = math.cos(angle), math.sin(angle), 1 - math.cos(angle)
    return np.array([[c + x*x*k, x*y*k - z*s, x*z*k + y*s],
                     [y*x*k + z*s, c + y*y*k, y*z*k - x*s],
                     [z*x*k - y*s, z*y*k + x*s, c + z*z*k]])


def quat(R: np.ndarray) -> np.ndarray:
    """Rotation matrix to a normalized MuJoCo wxyz quaternion."""
    w = math.sqrt(max(0.0, 1 + R[0, 0] + R[1, 1] + R[2, 2])) / 2
    if w > 1e-8:
        q = np.array([w, (R[2, 1] - R[1, 2]) / (4*w),
                      (R[0, 2] - R[2, 0]) / (4*w), (R[1, 0] - R[0, 1]) / (4*w)])
    else:
        i = int(np.argmax(np.diag(R)))
        if i == 0:
            x = math.sqrt(max(0.0, 1 + R[0, 0] - R[1, 1] - R[2, 2])) / 2
            q = np.array([(R[2, 1] - R[1, 2]) / (4*x), x,
                          (R[0, 1] + R[1, 0]) / (4*x), (R[0, 2] + R[2, 0]) / (4*x)])
        elif i == 1:
            y = math.sqrt(max(0.0, 1 - R[0, 0] + R[1, 1] - R[2, 2])) / 2
            q = np.array([(R[0, 2] - R[2, 0]) / (4*y), (R[0, 1] + R[1, 0]) / (4*y), y,
                          (R[1, 2] + R[2, 1]) / (4*y)])
        else:
            z = math.sqrt(max(0.0, 1 - R[0, 0] - R[1, 1] + R[2, 2])) / 2
            q = np.array([(R[1, 0] - R[0, 1]) / (4*z), (R[0, 2] + R[2, 0]) / (4*z),
                          (R[1, 2] + R[2, 1]) / (4*z), z])
    q = q / np.linalg.norm(q)
    return q if q[0] >= 0 else -q


def stl_vertices(path: Path) -> np.ndarray:
    with path.open("rb") as f:
        header = f.read(84)
        count = struct.unpack("<I", header[80:84])[0]
        data = f.read(50 * count)
    if len(header) != 84 or len(data) != 50 * count:
        raise ValueError(f"not a binary STL: {path}")
    triangles = [struct.unpack_from("<12f", data, i*50)[3:12] for i in range(count)]
    return np.asarray(triangles, dtype=np.float64).reshape(-1, 3)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source", type=Path, default=ROOT / "assets/roborigo/urdf/Roborigo.urdf")
    p.add_argument("--template", type=Path, default=ROOT / "assets/roborigo/roborigo.xml")
    p.add_argument("--out", type=Path, default=ROOT / "assets/roborigo")
    args = p.parse_args()
    source, template, out = args.source.resolve(), args.template.resolve(), args.out.resolve()
    mesh_out = out / "meshes"
    mesh_out.mkdir(parents=True, exist_ok=True)

    urdf = ET.parse(source).getroot()
    links = {canonical(e.get("name")): e for e in urdf.findall("link")}
    joints = {canonical(e.find("child").get("link")): e for e in urdf.findall("joint")}
    tree = ET.parse(template)
    root = tree.getroot()
    bodies = {e.get("name"): e for e in root.findall(".//body")}
    if set(bodies) != set(links):
        raise ValueError(f"body mismatch: template-only={set(bodies)-set(links)}, URDF-only={set(links)-set(bodies)}")

    mesh_hashes = {}
    for name, body in bodies.items():
        link = links[name]
        inertial = link.find("inertial")
        mass = float(inertial.find("mass").get("value"))
        com = vec(inertial.find("origin").get("xyz"))
        a = inertial.find("inertia").attrib
        tensor = np.array([[a["ixx"], a["ixy"], a["ixz"]],
                           [a["ixy"], a["iyy"], a["iyz"]],
                           [a["ixz"], a["iyz"], a["izz"]]], dtype=np.float64)
        values, vectors = np.linalg.eigh(tensor)
        if np.linalg.det(vectors) < 0:
            vectors[:, 0] *= -1
        target = body.find("inertial")
        target.set("pos", " ".join(f"{x:.17g}" for x in com))
        target.set("mass", f"{mass:.17g}")
        target.set("diaginertia", " ".join(f"{x:.17g}" for x in values))
        target.set("quat", " ".join(f"{x:.17g}" for x in quat(vectors)))

        if name != "base_link":
            joint = joints[name]
            origin = joint.find("origin")
            body.set("pos", " ".join(f"{x:.17g}" for x in vec(origin.get("xyz"))))
            body.set("quat", " ".join(f"{x:.17g}" for x in quat(rpy_mat(vec(origin.get("rpy"))))))
            j = body.find("joint")
            source_axis = joint.find("axis").get("xyz")
            source_limit = joint.find("limit")
            j.set("axis", source_axis)
            j.set("range", f"{float(source_limit.get('lower')):.17g} {float(source_limit.get('upper')):.17g}")
            j.set("damping", "0")
            j.set("frictionloss", "0")

        geoms = body.findall("geom")
        visual = next(g for g in geoms if g.get("name", "").endswith("_visual_0"))
        mesh_name = visual.get("mesh")
        mesh_el = root.find(f"asset/mesh[@name='{mesh_name}']")
        source_mesh = source.parent / link.find("visual/geometry/mesh").get("filename")
        filename = Path(mesh_el.get("file")).name
        destination = mesh_out / filename
        if not destination.exists() or sha256(source_mesh) != sha256(destination):
            try:
                shutil.copy2(source_mesh, destination)
            except PermissionError as e:
                raise PermissionError(f"mesh copy failed: {source_mesh} -> {destination}") from e
        mesh_el.set("file", filename)
        mesh_hashes[filename] = sha256(source_mesh)
        if name == "base_link":
            imu = body.find("site[@name='imu']")
            imu.set("pos", " ".join(f"{x:.17g}" for x in com))

    # Recompute the default standing height through the source kinematic chain.
    by_child = joints
    lowest = math.inf
    for side in ("left", "right"):
        name = f"{side}_ankle_roll_link"
        chain = []
        cursor = name
        while cursor != "base_link":
            joint = by_child[cursor]
            chain.append(joint)
            cursor = canonical(joint.find("parent").get("link"))
        position, rotation = np.zeros(3), np.eye(3)
        for joint in reversed(chain):
            origin = joint.find("origin")
            position = position + rotation @ vec(origin.get("xyz"))
            rotation = rotation @ rpy_mat(vec(origin.get("rpy")))
            joint_name = joint.get("name").removesuffix("_joint")
            rotation = rotation @ axis_mat(vec(joint.find("axis").get("xyz")), DEFAULT_Q.get(joint_name, 0.0))
        mesh_file = source.parent / links[name].find("visual/geometry/mesh").get("filename")
        vertices = stl_vertices(mesh_file)
        lowest = min(lowest, float((vertices @ rotation.T + position)[:, 2].min()))
    default_height = -lowest
    bodies["base_link"].set("pos", f"0 0 {default_height:.17g}")

    ET.indent(tree, space="  ")
    tree.write(out / "roborigo.xml", encoding="utf-8", xml_declaration=True)
    total_mass = sum(float(e.find("inertial/mass").get("value")) for e in links.values())
    manifest = {
        "source": str(source.relative_to(ROOT)) if source.is_relative_to(ROOT) else str(source),
        "source_sha256": sha256(source),
        "source_total_mass": total_mass,
        "default_height": default_height,
        "native_meshes": True,
        "visual_geoms": 22,
        "collision_geoms": 22,
        "mesh_sha256": mesh_hashes,
        "excluded_body_pairs": [["left_knee_link", "left_ankle_roll_link"],
                                ["right_knee_link", "right_ankle_roll_link"]],
    }
    (out / "build_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"xml": str(out / "roborigo.xml"), "total_mass": total_mass,
                      "default_height": default_height, "native_mesh_files": len(mesh_hashes)}, indent=2))


if __name__ == "__main__":
    main()
