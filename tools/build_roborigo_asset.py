"""Build the self-contained RoboRigo MJCF from the authoritative description.

The native STL files are copied byte-for-byte and are shared by the original visual and collision geoms. No mesh simplification or re-hulling
is performed. MuJoCo therefore compiles the same native convex collision hulls as the authoritative model; sim.py reads those compiled hull
vertices for imagined clearance instead of inserting the dense visual tessellation into every differentiable geometry evaluation.

Only training integration is changed: visual geoms are retained, collision geoms receive the RoboRigo condim/friction contract, the two
canonically overlapping same-side knee/ankle pairs are excluded, joint friction is left to RoboRigo RL JAX's actuator equation, foot sites are
added, and the source torque actuators/sensors are replaced by sim.py.
"""

import argparse
import hashlib
import json
import shutil
import xml.etree.ElementTree as ET
from pathlib import Path

import mujoco
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FOOT_SITES = {
    "left_ankle_roll_link": (0.0082, 0.0, -0.0477),
    "right_ankle_roll_link": (0.0082, 0.0, -0.0477),
}
# These source bodies overlap in the original CAD meshes throughout the canonical gait and recovery banks. Exclude only those two pairs;
# feet, all other self-collisions, and every native mesh remain active.
OVERLAPPING_SOURCE_PAIRS = (
    ("left_knee_link", "left_ankle_roll_link"),
    ("right_knee_link", "right_ankle_roll_link"),
)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--source", type=Path, required=True, help="roborigo-description/assets/roborigo/mjcf/roborigo.xml")
    p.add_argument("--out", type=Path, default=ROOT / "assets" / "roborigo")
    args = p.parse_args()
    source = args.source.resolve()
    out = args.out.resolve()
    mesh_out = out / "meshes"
    mesh_out.mkdir(parents=True, exist_ok=True)

    tree = ET.parse(source)
    root = tree.getroot()
    compiler = root.find("compiler")
    source_meshdir = (source.parent / compiler.get("meshdir", ".")).resolve()
    compiler.set("meshdir", "meshes")
    asset = root.find("asset")
    original_meshes = {m.get("name"): m.get("file") for m in asset.findall("mesh")}
    mesh_hashes = {}
    for mesh in asset.findall("mesh"):
        src = (source_meshdir / mesh.get("file")).resolve()
        filename = src.name
        shutil.copy2(src, mesh_out / filename)
        mesh.set("file", filename)
        mesh_hashes[filename] = sha256(src)

    visual_count = collision_count = 0
    for body in root.findall(".//body"):
        body_name = body.get("name")
        foot = body_name in FOOT_SITES
        for geom in body.findall("geom"):
            name = geom.get("name", "")
            if name.endswith("_collision_0"):
                if geom.get("mesh") not in original_meshes:
                    raise ValueError(f"collision geom {name} has no source mesh")
                geom.set("name", f"{'left_foot' if body_name == 'left_ankle_roll_link' else 'right_foot' if body_name == 'right_ankle_roll_link' else body_name}_collision")
                geom.set("contype", "1")
                geom.set("conaffinity", "1")
                geom.set("group", "1")
                geom.set("condim", "3" if foot else "1")
                if foot:
                    friction = np.asarray([float(x) for x in geom.get("friction", "1 0.005 0.0001").split()])
                    geom.set("friction", f"1.0 {friction[1]:g} {friction[2]:g}")
                collision_count += 1
            elif name.endswith("_visual_0"):
                visual_count += 1
        for joint in body.findall("joint"):
            # Friction is modeled once by env.actuator_torque, as in RoboRigo RL JAX, rather than once here and once there.
            joint.set("damping", "0")
            joint.set("frictionloss", "0")
        if foot:
            pos = " ".join(f"{x:.8f}" for x in FOOT_SITES[body_name])
            ET.SubElement(body, "site", {"name": "left_foot" if body_name.startswith("left") else "right_foot",
                                         "pos": pos, "size": "0.005"})
        if body_name == "base_link":
            body.set("pos", "0 0 0.3617")

    if visual_count != 22 or collision_count != 22:
        raise ValueError(f"expected 22 native visual and collision geoms, got {visual_count} and {collision_count}")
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
    manifest = {
        "source": str(source),
        "source_sha256": sha256(source),
        "native_meshes": True,
        "visual_geoms": visual_count,
        "collision_geoms": collision_count,
        "mesh_sha256": mesh_hashes,
        "excluded_body_pairs": [list(x) for x in OVERLAPPING_SOURCE_PAIRS],
        "mechanics_max_abs_error": errors,
    }
    (out / "build_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"xml": str(out / "roborigo.xml"), "native_mesh_files": len(mesh_hashes),
                      "visual_geoms": visual_count, "collision_geoms": collision_count,
                      "mechanics_max_abs_error": errors}, indent=2))


if __name__ == "__main__":
    main()
