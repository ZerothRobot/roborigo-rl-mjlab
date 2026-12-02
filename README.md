# RoboRigo RL JAX — Privileged Rough Terrain

RoboRigo 人形机器人盲地形速度跟踪、抗扰行走与倒地自起训练分支。项目使用 JAX 和 MuJoCo Warp，以可微世界模型、短时域 BPTT、终端 Critic bootstrap、混合 PPO 和双 AMP 运动先验联合学习运动与恢复。

本分支的核心是 **288 维盲 Actor 保持不变，220 维地形特权几何只进入世界模型和 Critic**。部署 Actor 不读取地形高度扫描，也不需要外部地形感知模块。

> 本分支发布为 `ZerothRobot/roborigo-rl-mjlab` 的 **`jax-rough`**，Python 包仍为 `roborigo_rl_jax`。虽然仓库名保留 `mjlab`，本分支代码是 JAX / MuJoCo Warp 实现。平地任务与平地模型见 **`jax-flat`**。

## 功能与实现

| 模块 | 当前实现 |
|---|---|
| 机器人 | RoboRigo，21 个主动关节；22 份原生 STL 同时用于视觉和碰撞 |
| 物理 | 5 ms 物理步长，4 个子步，50 Hz 控制频率 |
| 地形 | 平地、粗糙、上坡、下坡、上台阶、下台阶、随机方块，共七类 |
| 课程 | 按跟踪、存活等表现推进逐地形等级；课程等级不是固定地形实测通过率 |
| 命令范围 | `vx=[-0.8,0.8] m/s`，`vy=[-0.6,0.6] m/s`，`wz=[-0.8,0.8] rad/s` |
| Actor | 72 维单帧本体感知、4 帧历史，共 288 维输入、21 维 ODE 动作增量 |
| 特权信息 | 220 维地形几何只进入世界模型/Critic，不进入 Actor |
| 学习器 | 可微世界模型、48 步 imagined BPTT、Critic、真实轨迹 PPO 混合项 |
| 运动先验 | 步态与起身两个 WGAN-GP discriminator；AMP 特征为 60 维 |
| 训练数据 | 376 段精选步态，2,658.78 s；8 段倒地自起，50.98 s；均为 50 Hz |
| 浏览器评测 | MuJoCo WASM + Three.js，无 Python 后端；保留历史平地和地形演示场景 |

台阶/方块主要覆盖约 2–10 cm，粗糙地形覆盖约 ±1–3 cm，坡度包络为 0.03–0.16；具体生成与课程逻辑以 `roborigo_rl_jax/env.py`、`sim.py` 为准。技术边界见 [ROBORIGO.md](ROBORIGO.md)。

## 安装

训练建议环境：Linux x86_64、NVIDIA GPU、Python 3.12，以及支持 CUDA 12.8 或更新版本的驱动；参考训练机为 RTX 4090 24 GiB。

```bash
git clone --branch jax-rough https://github.com/ZerothRobot/roborigo-rl-mjlab.git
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

## 从零开始地形训练

以下命令对应备份模型的独立 12 小时实验配置；不传 `--load_checkpoint`，从随机初始化开始：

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

该实验不加载 `0011` 或任何旧 checkpoint，不继承旧权重、观测归一化、优化器或配置兼容状态。`wm_terrain=1` 为 `--terrain 1` 对应的核心配置；世界模型/Critic 接收地形特权，Actor 始终保持 288 维。

默认输出目录为 `runs/roborigo-rl-jax`，JAX 编译缓存为 `~/.cache/roborigo-rl-jax/jax`。所有 `Config` 字段都可作为同名命令行参数覆盖。例如：

```bash
# 减少并行环境的诊断运行
python -m roborigo_rl_jax.train --terrain 1 --num_envs 2048 --log_dir runs/terrain-e2048

# 关闭起身先验与倒地重置的地形对照
python -m roborigo_rl_jax.train --terrain 1 --amp_getup 0 --reset_floor 0 --log_dir runs/terrain-locomotion
```

每次训练写入：

- `config.json`：完整运行配置；
- `log.jsonl`：周期性训练与逐地形指标；
- `ckpt/NNNN.npz` 与 `ckpt/NNNN.json`：平均策略、实时策略及观测归一化；
- `ckpt/full/NNNN.npz`：完整训练状态。

## 已备份的地形模型

`backups/terrain-scratch-82250/` 保存本分支选出的地形模型：

- 来源：`runs/terrain-privileged-wm-critic-scratch-12h-v1`；
- checkpoint `0319`，iteration `82250`，averaged Actor；
- 288 维输入、21 维输出；
- 包含 averaged Actor、浏览器/ONNX 导出、配置、训练日志与 SHA-256 清单。

该独立实验最终由用户停止在 iteration `87700`，不是异常早退；停止时累计 `718,700,544` 环境步、约 701 分钟。备份选择采用固定 L8、无观测噪声的逐地形诊断，并结合回报、跟踪、存活与跌倒率，而不是使用最后一步或 Wall-clock reward 峰值。具体边界见 [模型备份 README](backups/terrain-scratch-82250/README.md)。

`backups/flat-posture-18300/` 是历史平地对照，不是本地形实验的初始化来源。

## 评测与渲染

```bash
python -m roborigo_rl_jax.evaluate runs/terrain-privileged-wm-critic-scratch-12h-v1 --last 3
python tools/render.py runs/terrain-privileged-wm-critic-scratch-12h-v1 --out figures/roborigo-terrain
python tools/check_heads.py --n 1024 --steps 100
```

课程等级、单场景交互演示和固定等级批量评测是不同指标；不能把训练课程等级直接解释为实机地形通过率。

## 浏览器仿真评测器

`viewer/` 是独立的 Vite 应用，在浏览器中执行真实 MuJoCo 物理和策略推理，不需要 ONNX 或 Python 服务。

```bash
cd viewer
npm ci
npm run dev
```

当前 `viewer/public/policy/latest.*` 的默认模型仍是 **91200 轮历史平地 Actor（`0259.npz`）**，另保留 **8550 轮**对照；它们不是上述 82250 地形备份。评测 82250 时，应按 [viewer/README.md](viewer/README.md) 的导出说明替换默认策略。

仓库根目录的 `docs/` 是同一评测器的静态试玩版：

```bash
python -m http.server 8080 --directory docs
```

访问 `http://127.0.0.1:8080/`。需要重建时运行 `cd viewer && npm run build -- --outDir ../docs`。旧平地、倒地恢复和地形演示报告只适用于其对应历史 checkpoint，不是 82250 模型的实机安全认证。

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
├── roborigo_rl_jax/                    # JAX 地形环境、世界模型、Actor、AMP、训练与评测
├── assets/roborigo/                    # 原生 MJCF 与 22 份 STL
├── backups/terrain-scratch-82250/      # 特权地形最优模型及训练/导出记录
├── backups/flat-posture-18300/         # 历史平地对照模型
├── data/roborigo/                      # 本地运动数据，不上传 GitHub
├── tools/                              # 资产、运动、渲染、校验与策略导出
├── tests/                              # Python 数值和契约测试
├── viewer/                             # 浏览器仿真与电机监测
├── docs/                               # 静态试玩构建
├── ROBORIGO.md                         # 本分支技术契约
└── THIRD_PARTY_NOTICES.md
```

## 上游与致谢

本项目由 InstantAMP 适配而来，保留其方法实现与许可声明，并继续致谢 InstantAMP、SuperMimic、XSoma、XMimic、BlinkMimic、InstantTrack、ODE Policy、mjlab、MuJoCo、MuJoCo Warp、NVIDIA Warp、JAX，以及 AMP、legged_lab 与 LAFAN1 的相关作者。

本项目与上述作者或组织没有隶属或背书关系。完整声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## License

代码以 [MIT License](LICENSE) 发布，上游版权声明均保留。第三方资产、依赖和运动数据遵循各自许可；上游 G1 数据许可不自动扩展到 RoboRigo 自有资产。
