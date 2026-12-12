# RoboRigo RL JAX — 12450 rough-terrain technical contract

本文档对应 `ZerothRobot/roborigo-rl-mjlab` 的 `new-jax-rough` 分支，Python 包为 `roborigo_rl_jax`。训练代码快照为 `e325e44009f0c5f6f48aa19b8e83957eaa077296`。

## 机器人与策略

- 21 个主动关节，采用 RoboRigo 的轴向、限位、默认站姿、基座高度、执行器和动作缩放。
- `assets/roborigo/roborigo.xml` 使用 22 份原生 STL 构建视觉几何和碰撞几何。
- 真实仿真使用 MuJoCo Warp 接触求解；世界模型中的接触与碰撞使用可微近似。
- Actor 单帧包含陀螺仪 3、投影重力 3、速度命令 3、关节位置 21、关节速度 21、上一动作 21、步态相位正余弦 2，共 74 维；4 帧组成 296 维输入，输出 21 维动作增量。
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

## 12450 模型与训练记录

`deploy/gen3-dr-aligned-reset040-seed0-3h-12450/` 对应 checkpoint `0011`、iteration `12450` 的 averaged Actor 和 `102,252,544` 环境步，训练计时 `train_s=7337.0865643 s`。

| 配置 | 数值 |
|---|---|
| 初始化 | 随机初始化，`load_checkpoint=""` |
| `num_envs / terrain` | 8192 / 1 |
| `reset_floor` | 0.4 |
| `minutes / ckpt_minutes` | 180 / 10 |
| 行走 AMP | 关闭，`amp_loco_w=0` |
| 起身 AMP | 开启，`amp_getup=1`、`amp_getup_full=1` |

实际完整训练配置保存为部署包中的 `training_config.json`，训练读取的 NPZ 输入保存在 `data/roborigo/`。

## 部署契约

- `policy.onnx`：默认板端模型，50 Hz，`obs[1,296] + prev_action[1,21] -> action[1,21]`，已嵌入归一化、BF16 激活舍入、LayerNorm、ELU 和 ODE。
- `policy_raw.onnx`：备选 raw Actor，不是默认板端模型。
- `web_manifest.json` / `web_weights.bin`：浏览器策略及权重。
- `source_checkpoint.npz`：iteration 12450 averaged Actor 源权重。
- `export_onnx_v2.py`：ONNX 导出与复现脚本。
- `posture.conf` / `deployment.json` / golden 文件：板端配置、来源记录和数值自检。
- `SHA256SUMS.txt`：部署包逐文件 SHA-256。

ONNX 数值验证共 8 组通过，最大误差约 `4.77e-7`。该结果不替代动态步态和实机验收。`posture.conf` 的 180 度姿态限制用于倒地起身实验，正常行走不应直接沿用。

## 验证与训练

```bash
JAX_PLATFORMS=cpu python -m pytest tests -q
python tools/check_heads.py --n 1024 --steps 100
```

测试覆盖资产、观测与动作契约、地形上下文、接触预算、执行器、运动学、reset、AMP、世界模型和 Critic。

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/gen3-dr-aligned-reset040-seed0-3h \
  --minutes 180 --num_envs 8192 --nccdmax 8 \
  --buffer_steps 150 --imag_remat full --terrain 1 \
  --reset_floor 0.4 --amp_loco_w 0 \
  --amp_getup 1 --amp_getup_full 1 --ckpt_minutes 10
```

`nconmax=64` 为普通接触容量，`nccdmax=8` 为每世界 CCD scratch 预算。训练日志包含 `overflow_ccd`、`nonfinite` 和 `nonfinite_env`。

## 资产构建

```bash
python tools/build_roborigo_asset.py \
  --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml
```
