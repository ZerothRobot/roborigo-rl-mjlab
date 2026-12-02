# RoboRigo RL JAX — Privileged rough-terrain technical contract

本文档对应 `ZerothRobot/roborigo-rl-mjlab` 的 **`jax-rough`** 分支。Python 包为 `roborigo_rl_jax`；`jax-flat` 是不含地形特权和逐地形课程的独立平地分支。

## 来源与机器人契约

实现改编自 InstantAMP 基线提交 `9fc8031055a18d58e84d9de90639660e7aa6b491`，保留 ODE Actor、可微世界模型、48 步想象、Critic、PPO 混合、双 WGAN-GP、命令状态机、reset/get-up 逻辑和优化器。

- 21 个主动关节，使用 RoboRigo 权威轴向、限位、默认站姿、基座高度、执行器与动作缩放。
- `assets/roborigo/roborigo.xml` 使用 22 份原生 STL，同时构建 22 个视觉几何和 22 个碰撞几何；不做视觉抽壳或低面数碰撞替代。
- 真实仿真使用原生 MuJoCo Warp 接触；想象接触和碰撞采用可微近似，不能要求两者逐位一致。
- Actor 单帧只含 72 维本体感知：陀螺仪 3、投影重力 3、速度命令 3、关节位置 21、关节速度 21、上一动作 21；4 帧组成 288 维，输出 21 维。
- 220 维地形特权几何只进入世界模型和 Critic；它不改变 Actor 输入，不属于部署时的外部感知要求。
- 七类地形为 `flat`、`rough`、`slope_up`、`slope_down`、`stairs_up`、`stairs_down`、`random_grid`。台阶/方块主要覆盖约 2–10 cm，粗糙地形约 ±1–3 cm，坡度包络为 0.03–0.16。
- 速度命令范围为 `vx=[-0.8,0.8] m/s`、`vy=[-0.6,0.6] m/s`、`wz=[-0.8,0.8] rad/s`，课程可以逐级缩放该包络。
- `data/roborigo/gait`：376 段、132,939 帧、2,658.78 s；`data/roborigo/recovery`：8 段、2,549 帧、50.98 s；均为 50 Hz，且不随 GitHub 分发。
- AMP 使用 60 个特征：21 关节位置、21 关节速度、基座角速度 3、投影重力 3、四个关键刚体位置 12。

## 奖励、执行器与随机化

- 线速度与角速度跟踪核分别为 `0.25 m/s` 和 `0.5 rad/s`；零指令默认姿态奖励继续生效。
- 摆动相足底 clearance、双脚腾空、接触加权滑移和超额定速度惩罚仅在相应的直立、非恢复和运动状态下生效，起身仍使用独立恢复目标。
- 执行器在输出轴 100 rpm 前保持峰值力矩，随后线性下降；腿部模组 170 rpm、手臂/腰部模组 210 rpm 到达当前保守空载端点。120 rpm 是软转速参考，踝关节另有 `12 rad/s` 下限参考；不直接裁剪关节 `qvel`。该曲线不是完整实机辨识电机图。
- 每个环境固定采样质量/惯量 `[0.90,1.10]`，转子惯量和电机强度 `[0.95,1.05]`，库仑/粘性关节摩擦 `[0.90,1.10]`，KP/KD `[0.95,1.05]`。
- 足底摩擦为 `[0.3,1.2]`；另有躯干质心偏移、控制目标编码器偏置、观测白噪声和周期性根速度扰动。
- 上述足底摩擦、质心 xyz 与八个动力学缩放组成 12 维世界模型上下文。地形上下文和动力学上下文都不直接输入 Actor。
- 周期性根速度扰动不覆盖所有地形 reset，不能把平地抗扰训练等同于全地形抗扰能力。
- 当前训练没有观测/动作通信时延随机化；观测噪声通过不能代表时延鲁棒性。

## 安装与验证

```bash
python -m pip install -r requirements.txt
JAX_PLATFORMS=cpu python -m pytest tests -q
# GPU：
python tools/check_heads.py --n 1024 --steps 100
```

测试覆盖资产、观测/动作契约、地形上下文、接触预算、执行器、运动学、reset、AMP、世界模型与 Critic 等。文档不把历史测试数量、课程等级或历史浏览器报告当成本次提交的重新验收结果。

## 训练与模型来源

备份模型对应的独立 12 小时实验配置：

```bash
python -m roborigo_rl_jax.train \
  --log_dir runs/terrain-privileged-wm-critic-scratch-12h-v1 \
  --minutes 720 --num_envs 8192 --nccdmax 8 \
  --buffer_steps 150 --imag_remat full --terrain 1
```

该实验从随机初始化开始，`load_checkpoint=""`，没有加载 `0011` 或旧地形/平地 checkpoint，也没有继承旧优化器、归一化或配置兼容状态。`nconmax=64` 保持普通接触容量，`nccdmax=8` 设置每世界独立 CCD scratch 预算；训练日志应持续检查 CCD overflow 和非有限状态。

`backups/terrain-scratch-82250/` 保存 checkpoint `0319`、iteration `82250` 的 averaged Actor。选择采用固定 L8、无观测噪声逐地形诊断，并结合回报、跟踪、存活和跌倒率；它不是最后一步模型，也不是从故障 checkpoint 续训的产物。

该实验最终由用户停止于 iteration `87700`、约 701 分钟和 `718,700,544` 环境步。`backups/flat-posture-18300/` 仅为历史平地对照，不是本次地形训练的初始化来源。

## 重建资产和运动数据

```bash
python tools/build_roborigo_asset.py --source /path/to/roborigo-description/assets/roborigo/mjcf/roborigo.xml
python tools/convert_roborigo_motions.py /path/to/canonical/gait data/roborigo/gait
python tools/convert_roborigo_motions.py /path/to/canonical/recovery data/roborigo/recovery
```

运动转换接收 canonical NPZ 的 `joint_names`、`body_names`、`joint_pos/vel`、`body_pos_w`、`body_quat_w`（wxyz）、`body_lin_vel_w` 和 `body_ang_vel_w`，输出项目统一的 50 Hz、xyzw 根四元数格式。
