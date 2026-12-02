# Flat posture policy backup

RoboRigo `jax-flat` 分支的 averaged Actor、训练状态、训练日志、曲线、配置和导出文件。

## 模型

| 项目 | 记录 |
|---|---|
| Run | `runs/flat-posture` |
| Checkpoint | `0011` |
| Iteration | `18300` |
| Environment steps | `150,437,888` |
| Actor | 288 维输入，21 维输出 |
| `track_lin` | 1.0826 |
| `track_ang` | 0.6856 |
| `posture` | 0.0363 |
| `up_frac` | 0.9930 |
| `fell` | 0.0055 |
| `ep_len` | 994.6 |

## 训练时间与曲线

| 阶段 | 迭代范围 | Wall time |
|---|---:|---:|
| `flat-8192-3h` | 0–13450 | 4838.16 s，80.64 min |
| `flat-posture` | 13450–18300 | 1796.71 s，29.95 min |
| 累计 | 0–18300 | **6634.87 s，110.58 min，约 1 h 50 min 35 s** |

`flat-posture` 的初始化文件为 `runs/flat-8192-3h/ckpt/full/0037.npz`，对应 iteration `13450` 和 `110,444,544` 环境步。

![Flat 18300 training curves](logs/training-curves.svg)

浅色线为日志值，粗线为 9 点滑动平均，虚线为 iteration `18300`。完整后续阶段日志记录至 iteration `24050`。

## 训练配置

- 并行环境：8192。
- 接触参数：`nconmax=64`、`nccdmax=8`、`njmax=640`。
- 世界模型：`horizon=48`、`buffer_steps=150`、`wm_hidden=512,512,512`、`wm_batch=2048`、`wm_batches=3`。
- Critic：`512,512,256`，5 epochs，4 minibatches。
- Actor：`pi_batch=2048`、`pi_updates=2`、`pi_lr=0.0003`。
- PPO：`ppo_frac=0.1`、`ppo_len=8`、`ppo_w=1.0`。
- 后续阶段：`minutes=100`、`imag_remat=full`、`log_every=50`、`ckpt_minutes=2`。

完整文件：[`logs/config.json`](logs/config.json) 和 [`logs/predecessor-config.json`](logs/predecessor-config.json)。

## 工作站

| 项目 | 配置 |
|---|---|
| 主机 | `zeitvex-X870-GAMING-X-WIFI7` |
| CPU | AMD Ryzen 9 9950X，16 核 32 线程 |
| GPU | NVIDIA GeForce RTX 4090，24,564 MiB |
| 内存 | 60 GiB |
| 操作系统 | Linux x86_64，kernel `7.0.0-43-generic` |
| NVIDIA 驱动 | 595.99.02 |
| Python / JAX | 3.12.3 / 0.7.2 |
| MuJoCo / Warp | 3.17.0 / 1.19.0 |

## 文件

- `checkpoints/actor-18300.npz`：averaged Actor 和观测归一化。
- `checkpoints/full-18300.npz`：完整训练状态。
- `checkpoints/0011.json`：iteration、train time 和环境步数。
- `exports/`：浏览器 manifest、BF16 权重、ONNX 和 export golden。
- `logs/predecessor-log.jsonl`：前序阶段训练日志。
- `logs/log.jsonl`：`flat-posture` 训练日志。
- `logs/config.json`、`logs/predecessor-config.json`：两阶段训练配置。
- `logs/training-curves.svg`：训练曲线。
- `logs/flat-posture.log`：训练标准输出。
- `SHA256SUMS`：文件完整性校验。

## 曲线复现

```bash
python tools/plot_training_curves.py \
  --log backups/flat-posture-18300/logs/predecessor-log.jsonl \
  --log backups/flat-posture-18300/logs/log.jsonl \
  --selected 18300 \
  --title "RoboRigo Flat — iteration 18300" \
  --output backups/flat-posture-18300/logs/training-curves.svg
```
