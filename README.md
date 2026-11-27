# 🐾 Quadruped Lab

基于 **MjLab** 的足式机器人运动控制项目，面向 **Unitree Go2** 与 **RoboRigo 人形双足**，支持平地与粗糙地形的速度跟踪、策略训练、可视化播放和策略导出。

提供 PROOF 高程图教师的普通地形训练任务，采用官方 `proof-loco@ae910b8` 教师网络与奖励，使用 SuperMimic 可微世界模型训练。

| 算法 | 机器人 | 平地任务 | 粗糙地形任务 |
| --- | --- | --- | --- |
| SuperMimic | Unitree Go2 | `Unitree-Go2-SuperMimic-Flat` | `Unitree-Go2-SuperMimic-Rough` |
| SuperMimic | RoboRigo（人形双足） | `RoboRigo-SuperMimic-Flat` | `RoboRigo-SuperMimic-Rough` |

人形双足任务移植 `roborigo-description` 的 2026-11-07 资产（21 关节、9.5475 kg、25/10 Nm 电机），
沿用 162 点高程教师与 PROOF 普通地形奖励，并按 0.37 m 站高下调台阶、箱块与斜坡难度。

## 🚀 快速开始

环境要求：Linux x86_64、Python 3.11；GPU 训练使用兼容 CUDA 13.0 的 NVIDIA 驱动。以下命令均在仓库根目录执行。

```bash
bash setup.sh --torch-backend cu130
export PATH="$HOME/.local/bin:$PATH"
uv run --no-sync python -B tools/check_install.py --device cuda
```

安装脚本会准备 uv、Python 和项目虚拟环境。CPU 安装与更多选项见 [安装指南](docs/setup.md)；日常运行保留 `--no-sync`，沿用已安装的后端。

## 🧠 训练

```bash
# PROOF 教师：普通粗糙地形预训练（Go2）
uv run --no-sync python scripts/train.py Unitree-Go2-SuperMimic-Rough \
  --device cuda:0 --num-envs 4096 --max-iterations 10000

# 人形双足：RoboRigo 粗糙地形
uv run --no-sync python scripts/train.py RoboRigo-SuperMimic-Rough \
  --device cuda:0 --num-envs 4096 --max-iterations 20000
```

平地使用表中对应的 `Flat` 任务。当前 `Rough` 包含原有地形及正反金字塔斜坡，保持在普通地形阶段。环境数与训练轮数按资源和实验目标调整；至少使用 2 个并行环境，网络、续训与导出接口见 [算法与任务说明](agents/README.md)。

默认产物目录：

- **SuperMimic**：Go2 为 `logs/supermimic/go2_supermimic/<运行标识>/`，RoboRigo 为 `logs/supermimic/roborigo_supermimic/<运行标识>/`

## 🎮 策略播放

将检查点路径替换为实际文件，并选择与训练一致的任务：

```bash
# 播放 SuperMimic 策略
uv run --no-sync python scripts/play.py Unitree-Go2-SuperMimic-Rough \
  --checkpoint-file '<实验目录>/model_1000.pt' --num-envs 1
```

查看器默认自动选择 MuJoCo 窗口或 Viser 浏览器界面，也可通过 `--viewer native` / `--viewer viser` 指定。添加 `--video True` 可将录像保存到实验目录的 `videos/play/`。

没有检查点时，可用 `--agent zero --num-envs 1` 查看环境。SuperMimic 播放需要保留检查点同目录的 `task_config.json`。完整参数可在训练或播放命令后添加 `--help` 查看。

## 项目结构

```text
src/tasks/   # 任务环境、奖励与课程
src/config/  # 机器人与任务配置
src/assets/  # 机器人模型与场景资源
agents/      # SuperMimic 算法
scripts/     # 训练与播放入口
tools/       # 训练环境安装与检查
docs/        # 安装与任务用法
```

## 文档与许可

- [算法与任务说明](agents/README.md)：配置、续训、高程输入与导出。
- [Go2 配置](src/config/go2/)：机器人、控制与任务参数。

项目采用 [MIT 许可](LICENSE)；引入的算法与机器人资产遵循各自目录中的许可及来源说明。
