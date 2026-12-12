#!/usr/bin/env bash
# One from-scratch hourly ablation. The caller supplies a unique run directory and optional seed.
set -euo pipefail
cd "$(dirname "$0")/.."

RUN_DIR="${1:?usage: train_gen3_ablation_1h.sh RUN_DIR [SEED] [TERRAIN]}"
SEED="${2:-0}"
TERRAIN="${3:-1}"
if [[ "$TERRAIN" != "0" && "$TERRAIN" != "1" ]]; then
  echo "TERRAIN must be 0 (flat) or 1 (rough)" >&2
  exit 2
fi
if [[ -e "$RUN_DIR/config.json" ]]; then
  echo "Refusing to mix a new run into an existing $RUN_DIR" >&2
  exit 2
fi
mkdir -p "$RUN_DIR" .tmp
export TMPDIR="$PWD/.tmp"

# Deliberately no --load_checkpoint: every ablation is a clean 60-minute run.
exec .venv/bin/python -m roborigo_rl_jax.train \
  --log_dir "$RUN_DIR" \
  --seed "$SEED" \
  --minutes 60 \
  --ckpt_minutes 10 \
  --log_every 50 \
  --num_envs 8192 \
  --nconmax 64 \
  --nccdmax 8 \
  --njmax 640 \
  --terrain "$TERRAIN" \
  --reset_floor 0.2 \
  --prob_shove 0.2 \
  --push 1 \
  --random_start 1 \
  --buffer_steps 150 \
  --warmup_steps 32 \
  --wm_only_iters 200 \
  --wm_batches 3 \
  --wm_batch 2048 \
  --wm_gate 2.0 \
  --wm_eval 1 \
  --horizon 48 \
  --pi_batch 2048 \
  --pi_updates 2 \
  --pi_micro 1 \
  --imag_unroll 4 \
  --imag_remat full \
  --mm_bf16 imag \
  --critic 1 \
  --critic_epochs 5 \
  --critic_mb 4 \
  --ppo_frac 0.1 \
  --ppo_len 8 \
  --amp_lerp 0 \
  --amp_loco_w 0 \
  --amp_w 0.5 \
  --amp_getup 1 \
  --amp_getup_full 1 \
  --amp_frames 10 \
  --amp_sampling command \
  --amp_delay 500 \
  --amp_ramp 4000 \
  --amp_disc_steps 2 \
  --amp_batch 4096
