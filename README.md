# RoboRigo RL JAX — Privileged Rough Terrain

RoboRigo 人形机器人地形速度跟踪、抗扰行走与倒地自起训练分支。训练器使用 JAX 和 MuJoCo Warp，结合可微世界模型、短时域 BPTT、终端 Critic bootstrap、PPO 混合项与 AMP 运动先验。

发布仓库为 `ZerothRobot/roborigo-rl-mjlab`，分支为 **`jax-rough`**，Python 包为 `roborigo_rl_jax`。平地任务位于 **`jax-flat`**。

## 系统架构

| 模块 | 配置 |
|---|---|
| 机器人 | 21 个主动关节，22 份原生 STL 用于视觉和碰撞 |
| 仿真 | 5 ms 物理步长，4 个子步，50 Hz 控制频率 |
| 地形 | 平地、粗糙、上坡、下坡、上台阶、下台阶、随机方块 |
| 课程 | 按跟踪与存活表现推进逐地形等级 |
| 命令范围 | `vx=[-0.8,0.8] m/s`，`vy=[-0.6,0.6] m/s`，`wz=[-0.8,0.8] rad/s` |
| Actor | 72 维单帧本体感知，4 帧历史，288 维输入，21 维 ODE 动作增量 |
| 世界模型 / Critic | 220 维地形几何与 12 维动力学上下文 |
| 学习器 | 48 步 imagined BPTT、Critic、真实轨迹 PPO 混合项 |
| 浏览器评测 | MuJoCo WASM、Three.js、键盘、双摇杆、手柄、拖拽和电机遥测 |

台阶与方块尺寸主要覆盖约 2–10 cm，粗糙地形约 ±1–3 cm，坡度包络为 0.03–0.16。技术契约见 [ROBORIGO.md](ROBORIGO.md)。

## 模型训练

模型文件位于 [`backups/terrain-scratch-82250/`](backups/terrain-scratch-82250/README.md)。

| 项目 | 记录 |
|---|---|
| 模型 | averaged Actor，checkpoint `0319`，iteration `82250` |
| 环境步数 | `674,054,144` |
| Wall time | **39524.17 s，658.74 分钟，约 10 小时 58 分 44 秒** |
| 训练计时 `train_s` | 39439.59 s，657.33 分钟 |
| 初始化 | 随机初始化，`load_checkpoint=""` |
| 指标 | `track_lin=0.5727`，`track_ang=0.4545`，`up_frac=0.9684`，`fell=0.1910` |
| 完整日志终点 | iteration `87700`，`718,700,544` 环境步，wall time 702.47 分钟 |

Wall time 包含日志记录的启动与编译时间，`train_s` 为训练循环累计计时。

### 训练曲线

![Rough 82250 training curves](backups/terrain-scratch-82250/logs/training-curves.svg)

![Rough terrain curriculum curves](backups/terrain-scratch-82250/logs/terrain-curves.svg)

横轴为训练迭代，浅色线为日志值，粗线为 9 点滑动平均，虚线标记 iteration `82250`。地形图展示七类地形的课程等级。

### 训练配置

| 参数 | 配置 |
|---|---|
| `num_envs` | 8192 |
| `terrain / wm_terrain` | 1 / 1 |
| `nconmax / nccdmax / njmax` | 64 / 8 / 640 |
| `buffer_steps / warmup_steps` | 150 / 32 |
| `horizon / imag_unroll / imag_remat` | 48 / 4 / full |
| `wm_hidden / wm_batch / wm_batches` | 512,512,512 / 2048 / 3 |
| `critic_hidden / critic_epochs / critic_mb` | 512,512,256 / 5 / 4 |
| `pi_batch / pi_updates / pi_lr` | 2048 / 2 / 0.0003 |
| `critic_lr / wm_lr` | 0.0003 / 0.0004 |
| `ppo_frac / ppo_len / ppo_w` | 0.1 / 8 / 1.0 |
| `minutes / log_every / ckpt_minutes` | 720 / 50 / 2 |
| `reset_floor / load_checkpoint` | 0.05 / `""` |

完整文件：[`config.json`](backups/terrain-scratch-82250/logs/config.json)。

### 工作站配置

| 项目 | 配置 |
|---|---|
| 主机 | `zeitvex-X870-GAMING-X-WIFI7` |
| 操作系统 | Linux x86_64，kernel `7.0.0-43-generic` |
| CPU | AMD Ryzen 9 9950X，16 核 32 线程 |
| GPU | NVIDIA GeForce RTX 4090，24,564 MiB |
| 内存 | 60 GiB |
| NVIDIA 驱动 | 595.99.02 |
| Python / JAX | 3.12.3 / 0.7.2 |
| MuJoCo / Warp | 3.17.0 / 1.19.0 |
| JAX 设备 | `CudaDevice(id=0)` |

## 安装与训练

```bash
git clone --branch jax-rough https://github.com/ZerothRobot/roborigo-rl-mjlab.git
cd roborigo-rl-mjlab
uv venv --python 3.12 .venv
source .venv/bin/activate
uv pip install --python .venv/bin/python -r requirements.txt
JAX_PLATFORMS=cpu python -m pytest tests -q
```

地形训练命令：

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/terrain-privileged-wm-critic-scratch-12h-v1 \
  --minutes 720 \
  --num_envs 8192 \
  --nccdmax 8 \
  --buffer_steps 150 \
  --imag_remat full \
  --terrain 1
```

训练输出包括 `config.json`、`log.jsonl`、平均策略、实时策略、观测归一化和完整训练状态。配置字段均可通过同名命令行参数设置。

## 评测

```bash
python -m roborigo_rl_jax.evaluate runs/terrain-privileged-wm-critic-scratch-12h-v1 --last 3
python tools/render.py runs/terrain-privileged-wm-critic-scratch-12h-v1 --out figures/roborigo-terrain
python tools/check_heads.py --n 1024 --steps 100
```

浏览器评测器：

```bash
cd viewer
npm ci
npm run dev
```

`viewer/public/policy/latest.*` 对应 iteration `91200`，`viewer/public/policy/8550/` 对应 iteration `8550`。iteration `82250` 的导出方法见 [viewer/README.md](viewer/README.md)。静态试玩版位于 `docs/`：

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
├── backups/terrain-scratch-82250/      # 地形模型、训练日志、曲线、配置与导出
├── backups/flat-posture-18300/         # 平地模型备份
├── tools/                              # 资产、渲染、校验、策略导出与曲线生成
├── tests/                              # Python 数值和契约测试
├── viewer/                             # 浏览器仿真与电机监测
├── docs/                               # 静态试玩构建
└── ROBORIGO.md                         # 技术契约
```

代码以 [MIT License](LICENSE) 发布。上游项目和依赖的版权声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
