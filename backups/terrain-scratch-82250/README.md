# Privileged-terrain scratch best checkpoint backup

Roborigo blind-Actor terrain policy snapshot from 2026-12-02. The Actor has 288 proprioceptive inputs and 21 joint outputs; the 220-dimensional privileged terrain features are used only by the world model and Critic during training.

## Selected model

- Run: `runs/terrain-privileged-wm-critic-scratch-12h-v1`
- Checkpoint: `0319`, iteration `82250`
- Training time: 657.33 minutes; 674,054,144 environment steps
- Initialization: new random initialization, with `load_checkpoint=""`
- Selection: first of 170 checkpoints after minute 360, using five-log smoothing and a composite of terrain level, edge success, tracking, upright rate, falls and reward
- Composite score: `0.6231282264`
- Smoothed metrics: terrain level `8.66925`, edge success `0.728232`, linear tracking `0.572385`, angular tracking `0.452521`, falls `0.182870`, upright `0.969687`, reward `0.0401316`
- Browser export: averaged Actor, 288 inputs, 21 outputs, four 72-dimensional frames, 50 Hz; maximum JAX/JS raw-action and ODE-action difference `2.3841858e-7`

The run was stopped normally at iteration `87700`, after 701.06 minutes and 718,700,544 environment steps. It was not continued from an older or failed checkpoint. The terrain curve was approximately converged by minute 360 and subsequently oscillated around a plateau; the last checkpoint is not the selected best checkpoint.

## Contents

- `checkpoints/actor-82250.npz`: averaged Actor inference checkpoint used for export.
- `checkpoints/0319.json`: iteration, training-time and environment-step metadata.
- `exports/origo-rl-jax-scratch-82250.json`: browser manifest.
- `exports/origo-rl-jax-scratch-82250.bin`: browser BF16-rounded weights.
- `exports/golden.json`: numerical export validation vectors.
- `logs/config.json`: complete training configuration, including 8192 environments, `nccdmax=8`, `buffer_steps=150`, `imag_remat=full`, and no loaded checkpoint.
- `logs/log.jsonl`: complete training metrics through termination.
- `logs/console.log`: complete training console output through termination.
- `SHA256SUMS.txt`: SHA-256 hashes of the backup payload.

The source tree in this commit contains the 220-dimensional terrain sampling and its integration into world-model prediction, imagined rollouts and the PPO Critic. No optimizer or full resume state is included in this inference-model backup.
