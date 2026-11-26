"""Build RoboRigo's self-contained InstantAMP MJCF from an authoritative asset snapshot.

The inertials, bodies, joint axes and joint limits are retained byte-for-value from the source XML. Visual meshes, sensors and the
standalone torque motors are omitted; sim.py adds the same position-actuator model used by InstantAMP. Each collision mesh is replaced
by a simplified convex hull. The real simulator and the imagined geometry therefore use the same vertices.

Dependencies (asset build only): numpy, trimesh, scipy and fast-simplification.
Example:
  python tools/build_roborigo_asset.py --source /path/to/roborigo.xml --faces 32
"""

from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET

import mujoco
import numpy as np
import trimesh


ROOT = Path(__file__).resolve().parents[1]
FOOT_SITES = {
    "left_ankle_roll_link": (0.00730, 0.0, -0.03287),
    "right_ankle_roll_link": (0.00730, 0.0, -0.03287),
}
# The authoritative full collision meshes already penetrate for these non-adjacent pairs throughout the canonical
# gait/recovery banks. Exclude only those pairs; all foot-ground and other robot self-collisions remain enabled.
OVERLAPPING_SOURCE_PAIRS = tuple((side + "_knee_link", side + "_ankle_roll_link") for side in ("left", "right"))


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def simplified_hull(path: Path, faces: int) -> tuple[trimesh.Trimesh, dict]:
    mesh = trimesh.load_mesh(path, process=True)
    if not isinstance(mesh, trimesh.Trimesh) or mesh.is_empty:
        raise ValueError(f"not a mesh: {path}")
    hull = mesh.convex_hull
    reduced = hull.simplify_quadric_decimation(face_count=faces)
    if reduced is None or reduced.is_empty:
        raise RuntimeError(f"could not simplify {path}")
    # Both MuJoCo and the JAX clearance code consume a convex hull. Re-hulling also removes any non-hull vertices left by simplification.
    reduced = reduced.convex_hull
    reduced.merge_vertices()
    info = {"source_vertices": int(len(mesh.vertices)), "hull_vertices": int(len(hull.vertices)),
            "hull_faces": int(len(hull.faces)), "vertices": int(len(reduced.vertices)), "faces": int(len(reduced.faces))}
    if len(reduced.vertices) < 4 or not reduced.is_watertight:
        raise ValueError(f"invalid reduced hull for {path}: {info}")
    return reduced, info


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--source", type=Path, required=True, help="authoritative roborigo.xml")
    p.add_argument("--out", type=Path, default=ROOT / "assets" / "roborigo")
    p.add_argument("--faces", type=int, default=32, help="maximum faces of each reduced collision hull")
    args = p.parse_args()
    source = args.source.resolve()
    out = args.out.resolve()
    mesh_out = out / "meshes"
    mesh_out.mkdir(parents=True, exist_ok=True)

    tree = ET.parse(source)
    root = tree.getroot()
    original_compiler = root.find("compiler")
    meshdir = (source.parent / (original_compiler.get("meshdir", ".") if original_compiler is not None else ".")).resolve()
    compiler = original_compiler
    if compiler is None:
        compiler = ET.SubElement(root, "compiler")
    compiler.set("angle", "radian")
    compiler.set("meshdir", ".")

    asset = root.find("asset")
    if asset is None:
        asset = ET.SubElement(root, "asset")
    original_meshes = {e.get("name"): e.get("file") for e in list(asset) if e.tag == "mesh"}
    for e in list(asset):
        asset.remove(e)

    manifest = {"source": str(source), "source_sha256": sha256(source), "faces_requested": args.faces, "collisions": {}}
    for body in root.findall(".//body"):
        body_name = body.get("name")
        for geom in list(body.findall("geom")):
            name = geom.get("name", "")
            if not name.endswith("_collision_0"):
                body.remove(geom)
                continue
            original = geom.get("mesh")
            if original not in original_meshes:
                raise ValueError(f"collision geom {name} has no source mesh")
            src_mesh = (meshdir / original_meshes[original]).resolve()
            reduced, info = simplified_hull(src_mesh, args.faces)
            mesh_name = f"{body_name}_collision"
            filename = f"{body_name}.stl"
            reduced.export(mesh_out / filename)
            ET.SubElement(asset, "mesh", {"name": mesh_name, "content_type": "model/stl", "file": f"meshes/{filename}"})
            geom.set("mesh", mesh_name)
            geom.set("name", f"{'left_foot' if body_name == 'left_ankle_roll_link' else 'right_foot' if body_name == 'right_ankle_roll_link' else body_name}_collision")
            geom.set("contype", "1")
            geom.set("conaffinity", "1")
            geom.set("group", "1")
            info["source_mesh"] = str(src_mesh)
            info["source_mesh_sha256"] = sha256(src_mesh)
            manifest["collisions"][name] = info
        for joint in body.findall("joint"):
            # Friction is modeled once by env.actuator_torque, as in InstantAMP, rather than once here and once there.
            joint.set("damping", "0")
            joint.set("frictionloss", "0")
        if body_name in FOOT_SITES:
            pos = " ".join(f"{x:.8f}" for x in FOOT_SITES[body_name])
            ET.SubElement(body, "site", {"name": "left_foot" if body_name.startswith("left") else "right_foot",
                                         "pos": pos, "size": "0.005"})
        if body_name == "base_link":
            body.set("pos", "0 0 0.3617")

    contact = root.find("contact")
    if contact is None:
        contact = ET.Element("contact")
        root.insert(list(root).index(root.find("worldbody")), contact)
    existing = {frozenset((e.get("body1"), e.get("body2"))) for e in contact.findall("exclude")}
    for pair in OVERLAPPING_SOURCE_PAIRS:
        if frozenset(pair) not in existing:
            ET.SubElement(contact, "exclude", {"body1": pair[0], "body2": pair[1]})

    for tag in ("actuator", "sensor"):
        for e in list(root.findall(tag)):
            root.remove(e)
    ET.indent(tree, space="  ")
    tree.write(out / "roborigo.xml", encoding="utf-8", xml_declaration=True)

    source_model = mujoco.MjModel.from_xml_path(str(source))
    built_model = mujoco.MjModel.from_xml_path(str(out / "roborigo.xml"))
    preserved = ("body_mass", "body_inertia", "body_ipos", "body_iquat", "jnt_axis", "jnt_range", "jnt_pos")
    errors = {name: float(np.max(np.abs(np.asarray(getattr(source_model, name)) - np.asarray(getattr(built_model, name)))))
              for name in preserved}
    if any(not np.isfinite(x) or x > 1e-7 for x in errors.values()):
        raise ValueError(f"robot mechanics changed during asset conversion: {errors}")
    manifest["mechanics_max_abs_error"] = errors
    (out / "build_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"xml": str(out / "roborigo.xml"), "collision_geoms": len(manifest["collisions"]),
                      "reduced_vertices": sum(v["vertices"] for v in manifest["collisions"].values()),
                      "source_vertices": sum(v["source_vertices"] for v in manifest["collisions"].values()),
                      "mechanics_max_abs_error": errors}, indent=2))


if __name__ == "__main__":
    main()
