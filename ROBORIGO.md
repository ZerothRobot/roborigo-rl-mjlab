# RoboRigo InstantAMP port

This directory is an independent port of pristine InstantAMP commit `9fc8031055a18d58e84d9de90639660e7aa6b491` (`roborigo/port` branch). It contains no modules, configs, checkpoints or experiment scripts from the retired RoboRigo BPTT project.

## What is adapted

- RoboRigo's 21 joints, non-mirrored axes/limits, default standing pose, base height, actuator armature/effort/PD/action-scale/friction.
- `assets/roborigo/roborigo.xml`: authoritative bodies, inertials and joints with 22 reduced convex collision meshes. Source and generated MJCF differ by `0.0` in mass, inertia, CoM, inertial quaternion, joint axis, range and position. Real simulation and imagined clearance consume the same mesh vertices. The two same-side knee/ankle-roll pairs are excluded because the authoritative full collision meshes already penetrate throughout the canonical motion banks; all other self-collisions and foot-ground contacts remain enabled.
- `data/roborigo/gait`: 14 clips, 26,188 frames / 523.76 s at 50 Hz.
- `data/roborigo/recovery`: 8 clips, 2,549 frames / 50.98 s at 50 Hz.
- AMP uses 60 features: 21 joint positions + 21 velocities + base angular velocity (3) + gravity (3) + four key-body positions (12). Arm ends replace wrist key bodies; there is no wrist reward.

The InstantAMP ODE actor, world model, 48-step imagination, critic, PPO mixture, WGAN-GP discriminators, command state machine, reward equations, reset/get-up logic and optimizers remain the reference implementation. Tracking kernels remain `1.0` and `3.14`. Only upright/rise heights are scaled by the ratio of RoboRigo's standing base height (`0.3617 m`) to G1's (`0.78 m`).

## Rebuild assets and motions

```bash
python tools/build_roborigo_asset.py --source /path/to/authoritative/roborigo.xml --faces 32
python tools/convert_roborigo_motions.py /path/to/canonical/gait data/roborigo/gait
python tools/convert_roborigo_motions.py /path/to/canonical/recovery data/roborigo/recovery
```

The asset builder additionally needs `trimesh`, `scipy` and `fast-simplification`. Generated assets are included, so training does not need those build-only packages. Motion conversion accepts canonical NPZ fields `joint_names`, `body_names`, `joint_pos/vel`, `body_pos_w`, `body_quat_w` (wxyz), `body_lin_vel_w` and `body_ang_vel_w`, and writes InstantAMP's xyzw root-quaternion contract.

## Validation

```bash
JAX_PLATFORMS=cpu python -m pytest tests -q
# GPU, after installing requirements.txt:
python tools/check_heads.py --n 1024 --steps 100
```

Local validation of this port: 9 passed. The untouched upstream checkout separately passed its 5 tests. The tests cover actuator equality with MuJoCo, velocity kinematics, default ground clearance, reset banks, exclusion of the persistent source knee/foot overlaps across both motion banks, both AMP window types, world-model target/integrator inversion, finite nonzero WM and Actor-through-reward gradients, and a real Critic update.

## Train

```bash
python -m pip install -r requirements.txt
# Validated on an RTX 4090 24 GiB:
python -m instantamp.train --log_dir runs/roborigo-4090-e2560-contactfix --minutes 30 --num_envs 2560 --imag_remat full
```

The 4090 configuration retains the complete InstantAMP recipe: ODE `dmax=3.24` / `amax=20`, 48-step horizon, 200 WM-only iterations, Critic and PPO mixture enabled. Full imagination rematerialization and 2560 environments keep the RoboRigo mesh contacts and BPTT within 24 GiB; 4096, 3584 and 3072 environments exhausted GPU memory during startup. The unmodified upstream defaults (`4096`, `imag_remat=none`) remain available for GPUs with more memory. Checkpoints are written under the run's `ckpt` directory every two minutes.

The earlier `roborigo-4090-e2560` run predates the two contact exclusions and is retained only as a comparison baseline. Its full checkpoint contains a world model and optimizer state learned under the old contact dynamics, so the contact-fixed run starts cleanly rather than resuming that state.
