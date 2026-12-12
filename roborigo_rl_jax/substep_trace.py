"""One control tick, four substeps, fixed action: compare q/qd/ctrl against the web WASM engine."""
import json

import jax
import jax.numpy as jnp
import numpy as np
from mujoco import mjx

from . import env
from .sim import Sim

web_action = np.asarray(json.load(open("web-action0.json")), np.float32)  # (21,) the shared first action
sim = Sim(1, 64, 640, "data/roborigo/gait", "data/roborigo/recovery", False, 0, 0.0, 0.0, False)  # fmt: skip
m = sim.m
qpos = np.concatenate(([0.0, 0.0, env.DEFAULT_HEIGHT, 1.0, 0.0, 0.0, 0.0], np.asarray(env.DEFAULT_Q)))
data = sim.dx.replace(qpos=jnp.asarray(qpos), qvel=jnp.zeros((m.nv,), jnp.float32))
target = env.joint_target(jnp.asarray(web_action), jnp.zeros((env.J,)))
act = env.ActuatorParams(*[jnp.asarray(x) for x in (env.KP, env.KD, env.EFFORT, env.FS, env.FD)])
out = []
for k in range(4):
    ctrl = env.actuator_ctrl(data.qpos[sim.qa], data.qvel[sim.va], target, act)
    data = mjx.step(sim.mx, data.replace(ctrl=ctrl))
    out.append({"substep": k, "q": np.asarray(data.qpos[7:]).tolist(), "qd": np.asarray(data.qvel[6:]).tolist(),
                "ctrl": np.asarray(ctrl).tolist(), "root_qd": np.asarray(data.qvel[:6]).tolist()})
    print(f"substep {k}: max|qd|={float(jnp.abs(data.qvel[6:]).max()):.6f} root_vx={float(data.qvel[0]):.6f}", flush=True)
with open(".tmp/mjx-substep-trace.json", "w") as f:
    json.dump(out, f)
