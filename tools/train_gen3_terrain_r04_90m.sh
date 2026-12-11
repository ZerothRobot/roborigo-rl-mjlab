#!/usr/bin/env bash
# R04: R02B with only terrain clearance changed to the 12450 half-sine definition.
set -euo pipefail
cd "$(dirname "$0")/.."

RUN_DIR="${1:?usage: train_gen3_terrain_r04_90m.sh RUN_DIR [SEED] [INIT_ACTOR_NPZ]}"
SEED="${2:-0}"
INIT_ACTOR="${3:-runs/gen3-dr-aligned-reset040-seed0-3h/ckpt/0011.npz}"
if [[ -e "$RUN_DIR/config.json" ]]; then
  echo "Refusing to mix a new run into an existing $RUN_DIR" >&2
  exit 2
fi
if [[ ! -f "$INIT_ACTOR" ]]; then
  echo "Actor initialization checkpoint not found: $INIT_ACTOR" >&2
  exit 2
fi
mkdir -p "$RUN_DIR" .tmp
export TMPDIR="$PWD/.tmp"

# Keep every R02B weak terrain weight and all training settings unchanged. Only
# the obstacle clearance uses the 12450 normalized half-sine shortfall. Flat
# rewards, get-up AMP, loco AMP=0 and per-motor recovery power caps remain fixed.
exec .venv/bin/python -m roborigo_rl_jax.train \
  --log_dir "$RUN_DIR" \
  --seed "$SEED" \
  --minutes 90 \
  --ckpt_minutes 10 \
  --log_every 50 \
  --num_envs 8192 \
  --nconmax 64 \
  --nccdmax 8 \
  --njmax 640 \
  --terrain 1 \
  --terrain_max_level 10 \
  --terrain_rewards weak_weights_full_clearance \
  --init_actor "$INIT_ACTOR" \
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
  --amp_loco_w 0.0 \
  --amp_w 0.5 \
  --amp_getup 1 \
  --amp_getup_full 1 \
  --amp_frames 10 \
  --amp_sampling command \
  --amp_delay 500 \
  --amp_ramp 4000 \
  --amp_disc_steps 2 \
  --amp_batch 4096
