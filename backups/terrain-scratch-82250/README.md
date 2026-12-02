# Privileged terrain policy backup

RoboRigo `jax-rough` 分支的 averaged Actor、训练日志、曲线、配置和导出文件。Actor 使用 288 维本体感知输入和 21 维关节输出；世界模型和 Critic 使用 220 维地形几何。

## 模型

| 项目 | 记录 |
|---|---|
| Run | `runs/terrain-privileged-wm-critic-scratch-12h-v1` |
| Checkpoint | `0319` |
| Iteration | `82250` |
| Environment steps | `674,054,144` |
| 初始化 | 随机初始化，`load_checkpoint=""` |
| Composite score | `0.6231282264` |
| `track_lin` | 0.5727 |
| `track_ang` | 0.4545 |
| `up_frac` | 0.9684 |
| `fell` | 0.1910 |

选择记录使用 minute 360 之后的 170 个 checkpoint、5 个日志点滑动平均，以及地形等级、到边率、跟踪、直立率、跌倒率和回报组成的综合分。

## 训练时间与曲线

| 计时 | 数值 |
|---|---:|
| Wall time | **39524.17 s，658.74 min，约 10 h 58 min 44 s** |
| `train_s` | 39439.59 s，657.33 min |

Wall time 包含启动与编译时间，`train_s` 为训练循环累计计时。完整日志记录至 iteration `87700`、`718,700,544` 环境步和 wall time `42148.33 s`。

![Rough 82250 training curves](logs/training-curves.svg)

![Rough terrain curriculum curves](logs/terrain-curves.svg)

浅色线为日志值，粗线为 9 点滑动平均，虚线为 iteration `82250`。地形图展示七类地形的课程等级。

## 训练配置

- 并行环境：8192。
- 地形：`terrain=1`、`wm_terrain=1`。
- 接触参数：`nconmax=64`、`nccdmax=8`、`njmax=640`。
- 世界模型：`horizon=48`、`buffer_steps=150`、`wm_hidden=512,512,512`、`wm_batch=2048`、`wm_batches=3`。
- Critic：`512,512,256`，5 epochs，4 minibatches。
- Actor：`pi_batch=2048`、`pi_updates=2`、`pi_lr=0.0003`。
- PPO：`ppo_frac=0.1`、`ppo_len=8`、`ppo_w=1.0`。
- 时间与初始化：`minutes=720`、`reset_floor=0.05`、`load_checkpoint=""`。

完整文件：[`logs/config.json`](logs/config.json)。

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

- `checkpoints/actor-82250.npz`：averaged Actor 和观测归一化。
- `checkpoints/0319.json`：iteration、train time 和环境步数。
- `exports/`：浏览器 manifest、BF16 权重、ONNX 和 export golden。
- `logs/log.jsonl`：训练与逐地形指标。
- `logs/config.json`：完整训练配置。
- `logs/training-curves.svg`：训练曲线。
- `logs/terrain-curves.svg`：逐地形课程曲线。
- `SHA256SUMS`：文件完整性校验。

## 曲线复现

```bash
python tools/plot_training_curves.py \
  --log backups/terrain-scratch-82250/logs/log.jsonl \
  --selected 82250 \
  --title "RoboRigo Rough — iteration 82250" \
  --output backups/terrain-scratch-82250/logs/training-curves.svg \
  --terrain-output backups/terrain-scratch-82250/logs/terrain-curves.svg
```
