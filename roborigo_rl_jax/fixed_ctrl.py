"""Fixed-control physics-only comparison: free fall vs ground contact, no policy."""
import json

import jax
import jax.numpy as jnp
import numpy as np
from mujoco import mjx

from . import env
from .sim import Sim

sim = Sim(1, 64, 640, "data/roborigo/gait", "data/roborigo/recovery", False, 0, 0.0, 0.0, False)  # fmt: skip
step = jax.jit(lambda d, c: mjx.step(sim.mx, d.replace(ctrl=c)))
m = sim.m
standing = np.concatenate(([0.0, 0.0, env.DEFAULT_HEIGHT, 1.0, 0.0, 0.0, 0.0], np.asarray(env.DEFAULT_Q)))
ctrl = jnp.asarray(np.asarray(env.DEFAULT_Q, np.float32)[None])
results = {}
for name, z in (("freefall", 2.0), ("ground", env.DEFAULT_HEIGHT)):
    qpos = jnp.asarray(standing[None].copy(), jnp.float32).at[0, 2].set(z)
    data = sim.dx.replace(qpos=qpos[0], qvel=jnp.zeros((m.nv,), jnp.float32))
    for k in range(100):  # 0.5 s of 5 ms substeps, constant position targets
        data = step(data, ctrl[0])
    results[name] = {"qpos": np.asarray(data.qpos).tolist(), "qvel": np.asarray(data.qvel).tolist()}
    print(name, "z=", float(data.qpos[2]), "max|qd|=", float(jnp.abs(data.qvel).max()), flush=True)
with open(".tmp/mjx-fixed-ctrl.json", "w") as f:
    json.dump(results, f)
