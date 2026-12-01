# Flat posture best checkpoint backup

Snapshot of the Roborigo flat-ground RL-JAX training project on 2026-12-01.

## Selected model

- Run: `runs/flat-posture`
- Checkpoint: `0011`, iteration `18300`
- Training steps: 150,437,888 environment steps
- Selection score: 2.8228 (`track_lin + track_ang + up_frac - 2 * fell + 2 * posture`)
- Metrics: `track_lin=1.0826`, `track_ang=0.6856`, `posture=0.0363`, `up_frac=0.9930`, `fell=0.0055`, `ep_len=994.6`

## Contents

- `checkpoints/actor-18300.npz`: averaged Actor checkpoint used for export.
- `checkpoints/full-18300.npz`: full training state for resuming training.
- `checkpoints/0011.json`: checkpoint iteration and timing metadata.
- `exports/`: browser JS manifest and BF16 weights, ONNX model, and export golden data.
- `logs/log.jsonl`: metrics from the posture-constrained run; point-in-time snapshot while training continued.
- `logs/flat-posture.log`: stdout/stderr from the posture-constrained run.
- `logs/flat-8192-3h.log`: stdout/stderr from the preceding run used to initialize this training.
- `logs/config.json`: posture-run training configuration.
- `SHA256SUMS.txt`: SHA-256 hashes of the backup payload.

The source tree in this commit also contains the zero-command posture reward in `roborigo_rl_jax/env.py` and full-state resume support in `roborigo_rl_jax/train.py`.
