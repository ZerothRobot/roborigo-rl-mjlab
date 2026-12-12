# RoboRigo RL JAX — Privileged rough-terrain technical contract

本文档对应 `ZerothRobot/roborigo-rl-mjlab` 的 `jax-rough` 分支，Python 包为 `roborigo_rl_jax`。

## 机器人与策略

- 21 个主动关节，采用 RoboRigo 的轴向、限位、默认站姿、基座高度、执行器和动作缩放。
- `assets/roborigo/roborigo.xml` 使用 22 份原生 STL 构建视觉几何和碰撞几何。
- 真实仿真使用 MuJoCo Warp 接触求解；世界模型中的接触与碰撞使用可微近似。
- Actor 单帧包含陀螺仪 3、投影重力 3、速度命令 3、关节位置 21、关节速度 21、上一动作 21，共 72 维；4 帧组成 288 维输入，输出 21 维动作增量。
- 世界模型和 Critic 使用 220 维地形几何与 12 维动力学上下文。
- 地形类型为 `flat`、`rough`、`slope_up`、`slope_down`、`stairs_up`、`stairs_down`、`random_grid`。
- 台阶与方块主要覆盖约 2–10 cm，粗糙地形约 ±1–3 cm，坡度包络为 0.03–0.16。
- 速度命令范围为 `vx=[-0.8,0.8] m/s`、`vy=[-0.6,0.6] m/s`、`wz=[-0.8,0.8] rad/s`。
- AMP 特征包含关节位置、关节速度、基座角速度、投影重力和四个关键刚体位置，共 60 维。

## 奖励、执行器与动力学

- 线速度与角速度跟踪核分别为 `0.25 m/s` 和 `0.5 rad/s`，零指令状态使用默认姿态奖励。
- 足底 clearance、双脚腾空、接触加权滑移和超额定速度项按直立、恢复和运动状态启用。
- 执行器曲线在输出轴 100 rpm 前采用峰值力矩，之后线性下降；腿部模组空载端点为 170 rpm，手臂/腰部模组为 210 rpm。
- 120 rpm 为软转速参考，踝关节参考下限为 `12 rad/s`。
- 每个环境采样质量/惯量 `[0.90,1.10]`，转子惯量和电机强度 `[0.95,1.05]`，库仑/粘性关节摩擦 `[0.90,1.10]`，KP/KD `[0.95,1.05]`。
- 足底摩擦范围为 `[0.3,1.2]`，并采样躯干质心偏移、控制目标编码器偏置、观测白噪声和根速度扰动。
- 足底摩擦、质心 xyz 与八个动力学缩放组成 12 维动力学上下文。

## 模型与训练记录

`backups/terrain-scratch-82250/` 对应 averaged Actor、checkpoint `0319`、iteration `82250` 和 `674,054,144` 环境步。

| 计时 | 数值 |
|---|---:|
| Wall time | **39524.17 s，658.74 min，约 10 h 58 min 44 s** |
| `train_s` | 39439.59 s，657.33 min |

初始化配置为随机初始化和 `load_checkpoint=""`。完整日志记录至 iteration `87700`、`718,700,544` 环境步和 wall time `42148.33 s`。

![Rough 82250 training curves](backups/terrain-scratch-82250/logs/training-curves.svg)

![Rough terrain curriculum curves](backups/terrain-scratch-82250/logs/terrain-curves.svg)

工作站采用 AMD Ryzen 9 9950X、NVIDIA GeForce RTX 4090 24 GiB、60 GiB 内存、Python 3.12.3、JAX 0.7.2、MuJoCo 3.17.0 和 Warp 1.19.0。

## 验证与训练

```bash
JAX_PLATFORMS=cpu python -m pytest tests -q
python tools/check_heads.py --n 1024 --steps 100
```

测试覆盖资产、观测与动作契约、地形上下文、接触预算、执行器、运动学、reset、AMP、世界模型和 Critic。

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/terrain-privileged-wm-critic-scratch-12h-v1 \
  --minutes 720 --num_envs 8192 --nccdmax 8 \
  --buffer_steps 150 --imag_remat full --terrain 1
```

`nconmax=64` 为普通接触容量，`nccdmax=8` 为每世界 CCD scratch 预算。训练日志包含 `overflow_ccd`、`nonfinite` 和 `nonfinite_env`。

## 曲线生成

```bash
python tools/plot_training_curves.py \
  --log backups/terrain-scratch-82250/logs/log.jsonl \
  --selected 82250 \
  --title "RoboRigo Rough — iteration 82250" \
  --output backups/terrain-scratch-82250/logs/training-curves.svg \
  --terrain-output backups/terrain-scratch-82250/logs/terrain-curves.svg
```

## 资产构建

```bash
python tools/build_roborigo_asset.py \
  --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml
```
