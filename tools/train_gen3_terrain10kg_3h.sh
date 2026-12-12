#!/usr/bin/env bash
# From-scratch Gen3 rewards + 0319 terrain/WM/Critic/PPO+BPTT on the 10 kg robot.
set -euo pipefail
cd "$(dirname "$0")/.."

RUN_DIR="runs/gen3-terrain10kg-l5-3h-seed0"
if [[ -e "$RUN_DIR/config.json" ]]; then
  echo "Refusing to mix a new run into an existing $RUN_DIR" >&2
  exit 2
fi
mkdir -p "$RUN_DIR" .tmp
export TMPDIR="$PWD/.tmp"

# Deliberately no --load_checkpoint: this is a clean training run.
exec .venv/bin/python -m roborigo_rl_jax.train \
  --log_dir "$RUN_DIR" \
  --seed 0 \
  --minutes 180 \
  --ckpt_minutes 10 \
  --log_every 50 \
  --num_envs 8192 \
  --nconmax 64 \
  --nccdmax 8 \
  --njmax 640 \
  --terrain 1 \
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
