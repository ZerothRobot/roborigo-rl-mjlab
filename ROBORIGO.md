# RoboRigo RL JAX technical contract

RoboRigo RL JAX is adapted from pristine InstantAMP commit `9fc8031055a18d58e84d9de90639660e7aa6b491`. This document records the current robot, motion, simulation and training contract; the repository and Python package use the `roborigo-rl-jax` / `roborigo_rl_jax` names.

## What is adapted

- RoboRigo's 21 joints, non-mirrored axes/limits, default standing pose, base height, actuator armature/effort/PD/action-scale/friction.
- `assets/roborigo/roborigo.xml`: the 22 native STL files from `roborigo-description` are copied byte-for-byte and shared by 22 original visual geoms and 22 collision geoms. No visual stripping, mesh decimation or 32-face re-hulling remains. Real simulation uses those native collisions; imagined clearance uses MuJoCo's exact compiled hull vertices (3,458 across all meshes), not a second approximate geometry and not the dense visual tessellation. Source and generated MJCF differ by `0.0` in mass, inertia, CoM, inertial quaternion, joint axis, range and position. The two same-side knee/ankle-roll pairs are excluded because the authoritative full collision meshes already penetrate throughout the canonical motion banks; all other self-collisions and foot-ground contacts remain enabled. Foot `condim=3` / nominal friction `1.0` and other robot collider `condim=1` follow the description's collision contract.
- Velocity commands retain InstantAMP's uniform sampler and 3–8 s resampling but use the requested conservative RoboRigo baseline envelope: `vx=[-0.5,0.8] m/s`, `vy=[-0.3,0.3] m/s`, `wz=[-0.5,0.5] rad/s`. For reference, the clips' 95th-percentile speeds are about 0.38 m/s for walking, 0.72 m/s for running and 0.27 m/s for lateral motion; the previous G1 range (`vx` up to 3.0 m/s) is not used.
- `data/roborigo/gait`: 14 clips, 26,188 frames / 523.76 s at 50 Hz.
- `data/roborigo/recovery`: 8 clips, 2,549 frames / 50.98 s at 50 Hz.

The NPZ motion clips are local runtime inputs and are intentionally excluded from GitHub. Place them at the paths above before running the complete tests or training; the browser viewer does not require them.
- AMP uses 60 features: 21 joint positions + 21 velocities + base angular velocity (3) + gravity (3) + four key-body positions (12). Arm ends replace wrist key bodies; there is no wrist reward.

The InstantAMP ODE actor, world model, 48-step imagination, critic, PPO mixture, WGAN-GP discriminators, command state machine, reward equations, reset/get-up logic and optimizers remain the reference implementation. Tracking kernels remain `1.0` and `3.14`. Only upright/rise heights are scaled by the ratio of RoboRigo's standing base height (`0.3617 m`) to G1's (`0.78 m`).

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

Local and remote Linux validation: 11 passed. The untouched upstream checkout separately passed its 5 tests. The tests cover native mesh hashes and visual/collision counts, the requested command envelope, independent ordinary/CCD contact budgets, actuator equality with MuJoCo, velocity kinematics, default ground clearance, reset banks, exclusion of the persistent source knee/foot overlaps across both motion banks, both AMP window types, world-model target/integrator inversion, finite nonzero WM and Actor-through-reward gradients, and a real Critic update. On the RTX 4090, the native `check_heads --n 1024 --steps 100` run completed with 99.79% real/imagined termination agreement and zero maximum difference for tracking and joint-limit terms.

## Train

```bash
python -m pip install -r requirements.txt
# RTX 4090 24 GiB, native assets and requested command envelope:
# Keep all 64 ordinary contacts per world; bound only the independent CCD scratch pool.
python -m roborigo_rl_jax.train --log_dir runs/roborigo-rl-jax-4090-e4096-2h --minutes 120 --num_envs 4096 --nccdmax 16 --imag_remat full
```

The 4090 configuration retains the complete InstantAMP recipe: ODE `dmax=3.24` / `amax=20`, 48-step horizon, 200 WM-only iterations, Critic and PPO mixture enabled. `nconmax=64` remains unchanged, while `nccdmax=16` sizes Warp's independent CCD scratch pool instead of implicitly setting it to 64 per world. CCD overflow is accumulated across all four physics substeps and reported in training logs; `nccdmax=0` preserves the original allocation behavior. This capacity change is validated by overflow and aggregate contact checks, not by a claim of bitwise trajectory equality: native GPU contact reduction is not bitwise deterministic even between identical-capacity simulator instances. The 4096-environment native run reached iteration 600 with zero CCD overflow, about 9.06 GiB GPU memory and 2.953 iterations/s (12,096 environment steps/s) over the matched 250–600 interval. Full imagination rematerialization remains enabled. Checkpoints are written under the run's `ckpt` directory every two minutes.

The earlier `roborigo-4090-e2560` run predates the native geometry, requested command envelope and two contact exclusions, and is retained only as a comparison baseline. Its full checkpoint contains a world model and optimizer state learned under different contact and command dynamics, so the native run starts cleanly rather than resuming that state.
