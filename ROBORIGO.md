# RoboRigo RL JAX technical contract

RoboRigo RL JAX is adapted from pristine InstantAMP commit `9fc8031055a18d58e84d9de90639660e7aa6b491`. This document records the current robot, motion, simulation and training contract; the repository and Python package use the `roborigo-rl-jax` / `roborigo_rl_jax` names.

## What is adapted

- RoboRigo's 21 joints, non-mirrored axes/limits, default standing pose, base height, actuator armature/effort/PD/action-scale/friction.
- `assets/roborigo/roborigo.xml`: the 22 native STL files from `roborigo-description` are copied byte-for-byte and shared by 22 original visual geoms and 22 collision geoms. No visual stripping, mesh decimation or 32-face re-hulling remains. Real simulation uses those native collisions; imagined clearance uses MuJoCo's exact compiled hull vertices (3,458 across all meshes), not a second approximate geometry and not the dense visual tessellation. Source and generated MJCF differ by `0.0` in mass, inertia, CoM, inertial quaternion, joint axis, range and position. The two same-side knee/ankle-roll pairs are excluded because the authoritative full collision meshes already penetrate throughout the canonical motion banks; all other self-collisions and foot-ground contacts remain enabled. Foot `condim=3` / nominal friction `1.0` and other robot collider `condim=1` follow the description's collision contract.
- Velocity commands retain InstantAMP's uniform sampler and 3–8 s resampling with the requested symmetric envelope: `vx=[-1.0,1.0] m/s`, `vy=[-1.0,1.0] m/s`, `wz=[-1.0,1.0] rad/s`. The selected demonstrations cover most bins but their persistent median speeds do not reach every edge of this envelope, so edge commands remain an evaluated extrapolation rather than guaranteed tracking performance.
- `data/roborigo/gait`: 376 selected clips, 132,939 frames / 2,658.78 s at 50 Hz; the previous 14 clips were removed.
- `data/roborigo/recovery`: 8 clips, 2,549 frames / 50.98 s at 50 Hz.

The NPZ motion clips are local runtime inputs and are intentionally excluded from GitHub. Place them at the paths above before running the complete tests or training; the browser viewer does not require them.
- AMP uses 60 features: 21 joint positions + 21 velocities + base angular velocity (3) + gravity (3) + four key-body positions (12). Arm ends replace wrist key bodies; there is no wrist reward.

The InstantAMP ODE actor, world model, 48-step imagination, critic, PPO mixture, WGAN-GP discriminators, command state machine, reset/get-up logic and optimizers remain the reference implementation. The current task contract deliberately changes the following:
- Linear/angular tracking kernels are `0.25 m/s` and `0.5 rad/s`; linear tracking weight is `1.5`. Locomotion adds a one-sided 4 cm swing-clearance penalty, a small two-foot-flight penalty, stronger contact-weighted slip (`-1.0`) and a rated-speed excess penalty. All foot terms are gated by upright, non-recovery and commanded-motion state, so get-up behavior retains its separate recovery objective.
- The actuator uses output-side peak torque through 100 rpm, then a linear decay to zero at no-load speed (240 rpm for 10 N.m modules; 9477/36 rpm for 25 N.m modules). Rated 120 rpm is a soft speed-reference penalty, with the lower 12 rad/s ankle reference retained; joint velocity is never clipped directly. The curve is a conservative interpolation of the supplied table, not a measured full motor map.
- Domain randomization retains AMP_mjlab's foot friction `[0.3,1.2]`, encoder bias, torso CoM offset, observation noise and 1–3 s six-component root pushes. Per-environment nominal mass/inertia/armature/motor strength and PD gains vary by ±10%, static/dynamic joint friction by ±20%. These eight scales join foot friction and CoM offset in the 12-dimensional world-model context. Rough terrain and height scans are not part of this flat-ground JAX task.
- Locomotion AMP defaults to `--amp_sampling command`: equal probability mass per clip, uniform windows within a clip, then 5×5×5 `(vx,vy,wz)` histogram matching against valid robot windows. `--amp_sampling clip` disables command matching and `--amp_sampling window` restores the legacy frame-weighted sampler. Recovery AMP remains unchanged.

Only upright/rise heights are scaled by the ratio of RoboRigo's standing base height (`0.3617 m`) to G1's (`0.78 m`).

## Rebuild assets and motions

```bash
python tools/build_roborigo_asset.py --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml
python tools/convert_roborigo_motions.py /path/to/canonical/gait data/roborigo/gait
python tools/convert_roborigo_motions.py /path/to/canonical/recovery data/roborigo/recovery
```

The asset builder needs MuJoCo and NumPy from `requirements.txt`; no mesh-simplification package is used. Generated native assets are included. Motion conversion accepts canonical NPZ fields `joint_names`, `body_names`, `joint_pos/vel`, `body_pos_w`, `body_quat_w` (wxyz), `body_lin_vel_w` and `body_ang_vel_w`, and writes InstantAMP's xyzw root-quaternion contract.

## Validation

```bash
JAX_PLATFORMS=cpu python -m pytest tests -q
# GPU, after installing requirements.txt:
python tools/check_heads.py --n 1024 --steps 100
```

Current local CPU validation: 12 passed in 300.13 s. The tests cover native mesh hashes and visual/collision counts, the requested command envelope, independent ordinary/CCD contact budgets, actuator equality with MuJoCo, the new torque-speed knee/no-load endpoint, velocity kinematics, per-foot clearance, default ground clearance, reset banks, exclusion of persistent source knee/foot overlaps, both AMP window types and command-matched sampling, the 12-dimensional dynamics context, world-model target/integrator inversion, finite nonzero WM and Actor-through-reward gradients, and a real Critic update. The viewer additionally passes 14 Node tests, a production Vite build and a real headless-Chrome MuJoCo interaction/physics regression with zero runtime errors. A two-world MuJoCo Warp step also completed with finite `qpos/qvel`, a `(2,12)` dynamics context, 13 reward terms, zero CCD overflow and zero divergence. The earlier RTX 4090 baseline results are historical and have not been rerun for this modified contract.

## Train

```bash
python -m pip install -r requirements.txt
# RTX 4090 24 GiB, native assets and requested command envelope:
# Keep all 64 ordinary contacts per world; bound only the independent CCD scratch pool.
python -m roborigo_rl_jax.train --log_dir runs/roborigo-rl-jax-4090-e4096-2h --minutes 120 --num_envs 4096 --nccdmax 16 --imag_remat full
```

The 4090 configuration retains the complete InstantAMP recipe: ODE `dmax=3.24` / `amax=20`, 48-step horizon, 200 WM-only iterations, Critic and PPO mixture enabled. `nconmax=64` remains unchanged, while `nccdmax=16` sizes Warp's independent CCD scratch pool instead of implicitly setting it to 64 per world. CCD overflow is accumulated across all four physics substeps and reported in training logs; `nccdmax=0` preserves the original allocation behavior. This capacity change is validated by overflow and aggregate contact checks, not by a claim of bitwise trajectory equality: native GPU contact reduction is not bitwise deterministic even between identical-capacity simulator instances. The 4096-environment native run reached iteration 600 with zero CCD overflow, about 9.06 GiB GPU memory and 2.953 iterations/s (12,096 environment steps/s) over the matched 250–600 interval. Full imagination rematerialization remains enabled. Checkpoints are written under the run's `ckpt` directory every two minutes.

The earlier `roborigo-4090-e2560` run predates the native geometry, requested command envelope and two contact exclusions, and is retained only as a comparison baseline. Its full checkpoint contains a world model and optimizer state learned under different contact and command dynamics, so the native run starts cleanly rather than resuming that state.
