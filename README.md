# RoboRigo RL JAX — 12450 rough-terrain baseline

RoboRigo 人形机器人地形速度跟踪、抗扰行走与倒地自起训练分支。训练器使用 JAX 和 MuJoCo Warp，结合可微世界模型、短时域 BPTT、终端 Critic bootstrap、PPO 混合项与 AMP 运动先验。

本分支为 `ZerothRobot/roborigo-rl-mjlab` 的 **`new-jax-rough`**。代码快照对应训练提交 **`e325e44009f0c5f6f48aa19b8e83957eaa077296`**，部署策略为 **`gen3-dr-aligned-reset040-seed0-3h` 的 iteration 12450 averaged Actor**。未混入后续 R01–R08 消融代码或策略。

## 系统架构

| 模块 | 配置 |
|---|---|
| 机器人 | 21 个主动关节，22 份原生 STL 用于视觉和碰撞 |
| 仿真 | 5 ms 物理步长，4 个子步，50 Hz 控制频率 |
| 地形 | 平地、粗糙、上坡、下坡、上台阶、下台阶、随机方块 |
| 课程 | 按跟踪与存活表现推进逐地形等级 |
| 命令范围 | `vx=[-0.8,0.8] m/s`，`vy=[-0.6,0.6] m/s`，`wz=[-0.8,0.8] rad/s` |
| Actor | 74 维单帧本体感知与步态相位，4 帧历史，296 维输入，21 维 ODE 动作增量 |
| 世界模型 / Critic | 220 维地形几何与 12 维动力学上下文 |
| 学习器 | 48 步 imagined BPTT、Critic、真实轨迹 PPO 混合项 |
| 浏览器评测 | MuJoCo WASM、Three.js、键盘、双摇杆、手柄、拖拽和电机遥测 |

台阶与方块尺寸主要覆盖约 2–10 cm，粗糙地形约 ±1–3 cm，坡度包络为 0.03–0.16。技术契约见 [ROBORIGO.md](ROBORIGO.md)。

## 12450 训练与部署记录

| 项目 | 记录 |
|---|---|
| 训练提交 | `e325e44009f0c5f6f48aa19b8e83957eaa077296` |
| Run | `gen3-dr-aligned-reset040-seed0-3h` |
| 策略 | checkpoint `0011`，iteration `12450`，averaged Actor |
| 环境步数 | `102,252,544` |
| 训练计时 `train_s` | `7337.0865643 s`，约 122.28 分钟 |
| 初始化 | 随机初始化，`load_checkpoint=""` |
| 行走 AMP | 关闭，`amp_loco_w=0` |
| 起身 AMP | 开启，`amp_getup=1`、`amp_getup_full=1` |
| 计划训练时长 | 180 分钟 |

完整部署包位于 [`deploy/gen3-dr-aligned-reset040-seed0-3h-12450/`](deploy/gen3-dr-aligned-reset040-seed0-3h-12450/README.md)，包含：

- 默认板端 `policy.onnx` 与备选 `policy_raw.onnx`；
- Web 权重、manifest 和 golden 数值对照；
- 源 averaged Actor checkpoint、实际训练配置和导出脚本；
- 板端配置、golden 自检二进制、部署记录与 SHA-256 校验文件。

ONNX 已通过 8 组数值验证，最大误差约 `4.77e-7`。这不等于动态步态或实机验收通过。`posture.conf` 中用于倒地起身实验的 180 度姿态限制，不应直接用于正常行走部署。

## 训练配置

| 参数 | 配置 |
|---|---|
| `num_envs` | 8192 |
| `terrain` | 1 |
| `nconmax / nccdmax / njmax` | 64 / 8 / 640 |
| `buffer_steps / warmup_steps` | 150 / 32 |
| `horizon / imag_unroll / imag_remat` | 48 / 4 / full |
| `wm_hidden / wm_batch / wm_batches` | 512,512,512 / 2048 / 3 |
| `critic_hidden / critic_epochs / critic_mb` | 512,512,256 / 5 / 4 |
| `pi_batch / pi_updates / pi_lr` | 2048 / 2 / 0.0003 |
| `critic_lr / wm_lr` | 0.0003 / 0.0004 |
| `ppo_frac / ppo_len / ppo_w` | 0.1 / 8 / 1.0 |
| `minutes / log_every / ckpt_minutes` | 180 / 50 / 10 |
| `reset_floor / load_checkpoint` | 0.4 / `""` |

实际完整配置随部署包保存为 `training_config.json`。训练读取的输入数据位于 `data/roborigo/gait/` 和 `data/roborigo/recovery/`，共 384 个 NPZ 文件，使用 Git LFS 管理；克隆后运行 `git lfs pull`。

## 安装与训练

```bash
git clone --branch new-jax-rough https://github.com/ZerothRobot/roborigo-rl-mjlab.git
cd roborigo-rl-mjlab
git lfs pull
uv venv --python 3.12 .venv
source .venv/bin/activate
uv pip install --python .venv/bin/python -r requirements.txt
JAX_PLATFORMS=cpu python -m pytest tests -q
```

12450 基线训练命令：

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/gen3-dr-aligned-reset040-seed0-3h \
  --minutes 180 \
  --num_envs 8192 \
  --nccdmax 8 \
  --buffer_steps 150 \
  --imag_remat full \
  --terrain 1 \
  --reset_floor 0.4 \
  --amp_loco_w 0 \
  --amp_getup 1 \
  --amp_getup_full 1 \
  --ckpt_minutes 10
```

训练输出包括 `config.json`、`log.jsonl`、平均策略、实时策略、观测归一化和完整训练状态。配置字段均可通过同名命令行参数设置。

## 评测

```bash
python -m roborigo_rl_jax.evaluate runs/gen3-dr-aligned-reset040-seed0-3h --last 3
python tools/render.py runs/gen3-dr-aligned-reset040-seed0-3h --out figures/roborigo-terrain
python tools/check_heads.py --n 1024 --steps 100
```

浏览器评测器只保留 12450 基线策略：

```bash
cd viewer
npm ci
npm run dev
```

`viewer/public/policy/latest.*` 对应 iteration 12450。静态试玩版位于 `docs/`：

```bash
python -m http.server 8080 --directory docs
```

## 资产与目录

```bash
python tools/build_roborigo_asset.py \
  --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml
```

```text
roborigo-rl-mjlab/
├── roborigo_rl_jax/                    # 地形环境、世界模型、Actor、训练与评测
├── assets/roborigo/                    # MJCF 与 STL
├── data/roborigo/                      # 本次训练读取的 NPZ 输入与校验文件
├── deploy/                             # 仅 12450 完整部署包
├── tools/                              # 资产、渲染、校验与策略导出
├── tests/                              # Python 数值和契约测试
├── viewer/                             # 浏览器仿真与电机监测
├── docs/                               # 静态试玩构建，仅含 12450 策略
└── ROBORIGO.md                         # 技术契约
```

代码以 [MIT License](LICENSE) 发布。上游项目和依赖的版权声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
