# RoboRigo RL JAX

RoboRigo 人形机器人速度跟踪、抗扰行走与倒地自起训练仓库。项目使用 JAX 和 MuJoCo Warp，在单一策略中联合学习平地运动与跌倒恢复，并提供可直接在浏览器中运行的原生 MuJoCo 仿真评测器。

当前训练主线采用可微世界模型、短时域 BPTT、终端 Critic bootstrap、混合 PPO 和双 AMP 运动先验。起身参考动作只用于训练奖励与重置状态，不是部署时的外部控制输入。

> 本仓库已统一命名为 `roborigo-rl-jax`，Python 包为 `roborigo_rl_jax`。当前代码是面向 RoboRigo 的 JAX / MuJoCo Warp 实现，不使用旧仓库的 ManagerBased 任务、`uv` 命令或 PPO-only 入口。

## 功能与实现

| 模块 | 当前实现 |
|---|---|
| 机器人 | RoboRigo，21 个主动关节；22 份原生 STL 同时用于视觉和碰撞 |
| 物理 | 5 ms 物理步长，4 个子步，50 Hz 控制频率 |
| 任务 | 平地速度跟踪、随机推力扰动、倒地自起、起身后继续响应速度命令 |
| 命令范围 | `vx=[-1.0,1.0] m/s`，`vy=[-1.0,1.0] m/s`，`wz=[-1.0,1.0] rad/s` |
| Actor | 72 维单帧观测、4 帧历史，21 维 ODE 动作增量 |
| 学习器 | 可微世界模型、48 步 imagined BPTT、Critic、真实轨迹 PPO 混合项 |
| 运动先验 | 步态与起身两个 WGAN-GP discriminator；AMP 特征为 60 维 |
| 训练数据 | 376 段精选步态，2,658.78 s；8 段倒地自起，50.98 s；均为 50 Hz |
| 浏览器评测 | MuJoCo WASM + Three.js，无 Python 后端；包含键盘、双摇杆、手柄、拖拽和电机遥测 |

训练环境、观测、奖励、终止、命令状态机和世界模型想象过程共享同一套 JAX 函数。真实仿真使用原生 MuJoCo Warp 接触；想象过程中的足底接触与碰撞采用可微近似，具体边界见 [ROBORIGO.md](ROBORIGO.md)。

## 安装

训练建议环境：Linux x86_64、NVIDIA GPU、Python 3.12，以及支持 CUDA 12.8 或更新版本的驱动；当前参考训练机为 RTX 4090 24 GiB，使用 uv 管理独立环境。

```bash
git clone https://github.com/zeitvex/roborigo-rl-jax.git
cd roborigo-rl-jax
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

RTX 4090 24 GiB 的 4096 环境参考命令：

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/roborigo-rl-jax-4090-e4096 \
  --minutes 120 \
  --num_envs 4096 \
  --nccdmax 16 \
  --imag_remat full
```

默认输出目录为 `runs/roborigo-rl-jax`，JAX 编译缓存为 `~/.cache/roborigo-rl-jax/jax`。所有 `Config` 字段都可作为同名命令行参数覆盖；常用调整示例：

```bash
# 减少并行环境
python -m roborigo_rl_jax.train --num_envs 2048 --log_dir runs/e2048

# 加强起身想象样本
python -m roborigo_rl_jax.train --amp_getup_full 1 --imag_down 0.25 --log_dir runs/getup

# 只训练运动跟踪，关闭起身先验与倒地重置
python -m roborigo_rl_jax.train --amp_getup 0 --reset_floor 0 --log_dir runs/locomotion
```

每次训练写入：

- `config.json`：完整运行配置；
- `log.jsonl`：周期性训练指标；
- `ckpt/NNNN.npz` 与 `ckpt/NNNN.json`：平均策略、实时策略及观测归一化；
- `ckpt/full/NNNN.npz`：完整训练状态。

## 评测与渲染

对 checkpoint 做批量仿真评测：

```bash
python -m roborigo_rl_jax.evaluate runs/roborigo-rl-jax-4090-e4096 --last 3
```

渲染指定训练目录中的策略：

```bash
python tools/render.py runs/roborigo-rl-jax-4090-e4096 --out figures/roborigo
```

GPU 上检查真实转移与想象奖励、终止之间的一致性：

```bash
python tools/check_heads.py --n 1024 --steps 100
```

## 浏览器仿真评测器

`viewer/` 是独立的 Vite 应用，在浏览器中执行真实 MuJoCo 物理和策略推理，不需要 ONNX 或 Python 服务。

```bash
cd viewer
npm ci
npm run dev
```

打开终端显示的本地地址。默认加载 **12550 轮 averaged actor**，同时保留 **8550 轮**对照策略。

仓库根目录的 `docs/` 是同一评测器的静态试玩版，已包含策略权重、MuJoCo WASM 和机器人资产，不需要动作 NPZ、Python 推理服务或 npm 安装。用任意静态 HTTP 服务打开，例如：

```bash
python -m http.server 8080 --directory docs
```

然后访问 `http://127.0.0.1:8080/`。需要重建时运行 `cd viewer && npm run build -- --outDir ../docs`。评测器支持：

- 速度追踪和倒地自起场景、8 个确定性倒地起点；
- 键盘、双虚拟摇杆、手柄及参考项目一致的速度限幅；
- 直接拖拽机器人并施加受约束的物理冲量；
- 21 关节实际／PD 需求扭矩、转速、机械功率、峰值和超限状态；
- 200 Hz 全物理子步电机监测、8 组倒地自动评测和 JSON 报告。

详细操作、导出命令与调试接口见 [viewer/README.md](viewer/README.md)。当前 12550 策略的 8 组倒地评测均恢复 upright；模型内实际扭矩未超过 effort 限值，但 7 组出现转速超限，且所有组都有未裁剪 PD 需求饱和。该结果只适用于当前模型限值，不等同于实机安全认证。

## 重建资产和运动数据

```bash
python tools/build_roborigo_asset.py \
  --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml

python tools/convert_roborigo_motions.py \
  /path/to/canonical/gait data/roborigo/gait

python tools/convert_roborigo_motions.py \
  /path/to/canonical/recovery data/roborigo/recovery
```

资产构建器使用当前权威 RoboRigo 几何与动力学参数，不做视觉网格抽壳或低面数碰撞替代。转换器接收包含关节名、刚体名、位置、速度和四元数的 canonical NPZ，并输出项目统一的 50 Hz、xyzw 根四元数格式。

## 仓库结构

```text
roborigo-rl-jax/
├── roborigo_rl_jax/   # 环境、仿真、世界模型、Actor、AMP、训练与评测
├── assets/roborigo/     # 原生 MJCF 与 22 份 STL
├── data/roborigo/       # 本地提供的 376 段步态与 8 段恢复运动，不上传 GitHub
├── tools/               # 资产、运动、渲染、校验与 Web 策略导出
├── tests/               # Python 数值和契约测试
├── viewer/              # 原生浏览器仿真、电机监测及交互回归
├── docs/                # 内嵌策略与机器人资产的静态试玩构建
├── ROBORIGO.md          # RoboRigo 适配契约与 4090 训练细节
└── THIRD_PARTY_NOTICES.md
```

## 上游与致谢

本项目由 InstantAMP 适配而来，保留其方法实现与许可声明，并继续致谢：

- [InstantAMP](https://github.com/RoboticsResearchHubVN/InstantAMP)：单 GPU AMP 与世界模型训练实现；
- [SuperMimic](https://github.com/HybridRobotics/supermimic)：可微世界模型及解析策略梯度方法；
- [XSoma](https://github.com/nico-bohlinger/xsoma)、XMimic、BlinkMimic 与 InstantTrack：训练代码谱系；
- [ODE Policy](https://github.com/NTUMARS/ODE-POLICY)：动作增量 Actor；
- [mjlab](https://github.com/mujocolab/mjlab)、MuJoCo、MuJoCo Warp、NVIDIA Warp 与 JAX；
- AMP、legged_lab 与 LAFAN1 运动先验和数据工作。

本项目与上述作者或组织没有隶属或背书关系。引用信息和完整第三方声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## License

代码以 [MIT License](LICENSE) 发布，上游版权声明均保留。第三方资产、依赖和运动数据遵循各自许可；其中上游 G1 数据说明与 RoboRigo 项目数据应分别理解，不把上游许可自动扩展到 RoboRigo 自有资产。
