# RoboRigo RL JAX — Flat

RoboRigo 人形机器人平地速度跟踪、抗扰行走与倒地自起训练分支。项目使用 JAX 和 MuJoCo Warp，在单一策略中联合学习平地运动与跌倒恢复，并提供可直接在浏览器中运行的原生 MuJoCo 仿真评测器。

当前训练主线采用可微世界模型、短时域 BPTT、终端 Critic bootstrap、混合 PPO 和双 AMP 运动先验。起身参考动作只用于训练奖励与重置状态，不是部署时的外部控制输入。

> 本分支发布为 `ZerothRobot/roborigo-rl-mjlab` 的 **`jax-flat`**，Python 包仍为 `roborigo_rl_jax`。虽然仓库名保留 `mjlab`，本分支代码是 JAX / MuJoCo Warp 实现，不是 ManagerBased 或 PPO-only 任务。地形分支见 **`jax-rough`**。

## 功能与实现

| 模块 | 当前实现 |
|---|---|
| 机器人 | RoboRigo，21 个主动关节；22 份原生 STL 同时用于视觉和碰撞 |
| 物理 | 5 ms 物理步长，4 个子步，50 Hz 控制频率 |
| 任务 | 平地速度跟踪、随机推力扰动、零指令姿态约束、倒地自起 |
| 命令范围 | `vx=[-0.8,0.8] m/s`，`vy=[-0.6,0.6] m/s`，`wz=[-0.8,0.8] rad/s` |
| Actor | 72 维单帧本体感知、4 帧历史，共 288 维输入、21 维 ODE 动作增量 |
| 学习器 | 可微世界模型、48 步 imagined BPTT、Critic、真实轨迹 PPO 混合项 |
| 运动先验 | 步态与起身两个 WGAN-GP discriminator；AMP 特征为 60 维 |
| 训练数据 | 376 段精选步态，2,658.78 s；8 段倒地自起，50.98 s；均为 50 Hz |
| 浏览器评测 | MuJoCo WASM + Three.js，无 Python 后端；包含键盘、双摇杆、手柄、拖拽和电机遥测 |

本分支默认 `terrain=0`，不包含 `jax-rough` 的 220 维地形特权输入、逐地形课程或地形 checkpoint。详细技术边界见 [ROBORIGO.md](ROBORIGO.md)。

## 安装

训练建议环境：Linux x86_64、NVIDIA GPU、Python 3.12，以及支持 CUDA 12.8 或更新版本的驱动；参考训练机为 RTX 4090 24 GiB。

```bash
git clone --branch jax-flat https://github.com/ZerothRobot/roborigo-rl-mjlab.git
cd roborigo-rl-mjlab
uv venv --python 3.12 .venv
source .venv/bin/activate
uv pip install --python .venv/bin/python -r requirements.txt
```

先做 CPU 契约回归：

```bash
JAX_PLATFORMS=cpu python -m pytest tests -q
```

原生 RoboRigo MJCF 和 22 份 STL 已内化到仓库。**384 段运动数据不随 GitHub 分发**；完整 CPU 测试和训练前，需把本地 `gait`（376 段）与 `recovery`（8 段）放到 `data/roborigo/` 的同名子目录。`data/` 默认被 Git 忽略，浏览器评测器不依赖这些 NPZ。

## 训练

以下为新的独立平地训练示例；不传 `--load_checkpoint`，从随机初始化开始：

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/flat-scratch \
  --minutes 100 \
  --num_envs 8192 \
  --nccdmax 8 \
  --buffer_steps 150 \
  --imag_remat full
```

默认输出目录为 `runs/roborigo-rl-jax`，JAX 编译缓存为 `~/.cache/roborigo-rl-jax/jax`。所有 `Config` 字段都可作为同名命令行参数覆盖。例如：

```bash
# 减少并行环境
python -m roborigo_rl_jax.train --num_envs 2048 --log_dir runs/flat-e2048

# 只训练运动跟踪，关闭起身先验与倒地重置
python -m roborigo_rl_jax.train --amp_getup 0 --reset_floor 0 --log_dir runs/flat-locomotion
```

每次训练写入：

- `config.json`：完整运行配置；
- `log.jsonl`：周期性训练指标；
- `ckpt/NNNN.npz` 与 `ckpt/NNNN.json`：平均策略、实时策略及观测归一化；
- `ckpt/full/NNNN.npz`：完整训练状态。

## 已备份的平地模型

`backups/flat-posture-18300/` 保存本分支选出的平地模型：

- 来源：`runs/flat-posture`，checkpoint `0011`，iteration `18300`；
- averaged Actor，288 维输入、21 维输出；
- 环境步数 `150,437,888`；
- `track_lin=1.0826`、`track_ang=0.6856`、`up_frac=0.9930`、`fell=0.0055`；
- 包含 averaged Actor、完整恢复状态、浏览器/ONNX 导出、配置、日志与 SHA-256 清单。

该 `flat-posture` 运行从 `runs/flat-8192-3h/ckpt/full/0037.npz` 恢复后继续训练，**不是全新随机初始化运行**；这与上面的 scratch 示例是两种不同用途。选择依据与文件说明见 [模型备份 README](backups/flat-posture-18300/README.md)。

## 评测与渲染

```bash
python -m roborigo_rl_jax.evaluate runs/flat-posture --last 3
python tools/render.py runs/flat-posture --out figures/roborigo-flat
python tools/check_heads.py --n 1024 --steps 100
```

## 浏览器仿真评测器

`viewer/` 是独立的 Vite 应用，在浏览器中执行真实 MuJoCo 物理和策略推理，不需要 ONNX 或 Python 服务。

```bash
cd viewer
npm ci
npm run dev
```

当前 `viewer/public/policy/latest.*` 的默认模型是 **91200 轮 averaged Actor（`0259.npz`）**，另保留 **8550 轮**历史对照。它们不是上述 `flat-posture-18300` 备份模型；需要评测 18300 模型时，应按 [viewer/README.md](viewer/README.md) 的导出说明替换默认策略。

仓库根目录的 `docs/` 是同一评测器的静态试玩版：

```bash
python -m http.server 8080 --directory docs
```

访问 `http://127.0.0.1:8080/`。需要重建时运行 `cd viewer && npm run build -- --outDir ../docs`。评测器支持速度跟踪、8 个确定性倒地起点、键盘/双摇杆/手柄、物理拖拽，以及 200 Hz 电机遥测。

`viewer/reports/` 中 12550 模型的报告仅是历史对照，不能当作 91200、8550 或 18300 模型的实测结果，也不等同于实机安全认证。

## 重建资产和运动数据

```bash
python tools/build_roborigo_asset.py \
  --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml

python tools/convert_roborigo_motions.py \
  /path/to/canonical/gait data/roborigo/gait

python tools/convert_roborigo_motions.py \
  /path/to/canonical/recovery data/roborigo/recovery
```

## 仓库结构

```text
roborigo-rl-mjlab/
├── roborigo_rl_jax/                 # JAX 环境、世界模型、Actor、AMP、训练与评测
├── assets/roborigo/                 # 原生 MJCF 与 22 份 STL
├── backups/flat-posture-18300/      # 平地最优模型及训练/导出记录
├── data/roborigo/                   # 本地运动数据，不上传 GitHub
├── tools/                           # 资产、运动、渲染、校验与策略导出
├── tests/                           # Python 数值和契约测试
├── viewer/                          # 浏览器仿真与电机监测
├── docs/                            # 静态试玩构建
├── ROBORIGO.md                      # 本分支技术契约
└── THIRD_PARTY_NOTICES.md
```

## 上游与致谢

本项目由 InstantAMP 适配而来，保留其方法实现与许可声明，并继续致谢 InstantAMP、SuperMimic、XSoma、XMimic、BlinkMimic、InstantTrack、ODE Policy、mjlab、MuJoCo、MuJoCo Warp、NVIDIA Warp、JAX，以及 AMP、legged_lab 与 LAFAN1 的相关作者。

本项目与上述作者或组织没有隶属或背书关系。完整声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## License

代码以 [MIT License](LICENSE) 发布，上游版权声明均保留。第三方资产、依赖和运动数据遵循各自许可；上游 G1 数据许可不自动扩展到 RoboRigo 自有资产。
