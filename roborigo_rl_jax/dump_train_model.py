"""Dump the training engine's compiled MjModel parameters for comparison with the web WASM model."""
import json

import numpy as np

from .sim import build_scene

m = build_scene()
out = {
    "option": {"timestep": float(m.opt.timestep), "integrator": int(m.opt.integrator), "cone": int(m.opt.cone),
               "iterations": int(m.opt.iterations), "ls_iterations": int(m.opt.ls_iterations),
               "ccd_iterations": int(m.opt.ccd_iterations), "impratio": float(m.opt.impratio),
               "tolerance": float(m.opt.tolerance), "gravity": np.asarray(m.opt.gravity).tolist()},
    "total_mass": float(m.body_mass.sum()),
    "nu": int(m.nu), "ngeom": int(m.ngeom),
    "actuators": [{"name": m.actuator(i).name, "gain0": float(m.actuator_gainprm[i, 0]),
                   "bias1": float(m.actuator_biasprm[i, 1]), "bias2": float(m.actuator_biasprm[i, 2]),
                   "gear0": float(m.actuator_gear[i, 0]), "forcerange": np.asarray(m.actuator_forcerange[i]).tolist(),
                   "ctrlrange": np.asarray(m.actuator_ctrlrange[i]).tolist(),
                   "ctrllimited": int(m.actuator_ctrllimited[i]), "forcelimited": int(m.actuator_forcelimited[i])}
                  for i in range(m.nu)],
    "dofs": [{"name": m.joint(j).name, "armature": float(m.dof_armature[j]), "damping": float(m.dof_damping[j]),
              "frictionloss": float(m.dof_frictionloss[j]), "range": np.asarray(m.jnt_range[j]).tolist()}
             for j in range(m.njnt)],
    "geoms": [{"name": m.geom(g).name, "type": int(m.geom_type[g]), "condim": int(m.geom_condim[g]),
               "priority": int(m.geom_priority[g]), "friction": np.asarray(m.geom_friction[g]).tolist(),
               "solref": np.asarray(m.geom_solref[g]).tolist(), "solimp": np.asarray(m.geom_solimp[g]).tolist(),
               "contype": int(m.geom_contype[g]), "conaffinity": int(m.geom_conaffinity[g])}
              for g in range(m.ngeom)],
}
with open(".tmp/train-model-params.json", "w") as f:
    json.dump(out, f, indent=2)
print("wrote .tmp/train-model-params.json", out["total_mass"], out["option"])
