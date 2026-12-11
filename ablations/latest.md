# L5 连续消融最新状态

- 当前正式基线：`a4a58a9`，10 kg、完整三代奖励、0319 地形课程封顶 L5、WM/Critic、PPO+BPTT、v5arm 随机化上限。
- 协议：`docs/hourly-ablations.md`。每小时触发；任何训练占用 GPU 时只分析并记录 `skipped_gpu_busy`，不重叠训练、不自动停止既有训练。
- 定时任务：`18854709171970`，每小时第 32 分；触发轮次不重复创建任务。

## 已完成

- A01 `action_rate=-0.30`：动作变化约降 12%，但地形下降、抬脚未改善；不继续加强。
- A02 `joint_acc=-1.5e-6`：物理加速度只降约 3.6%，动作变化约降 1.3%，姿态、抬脚、跟踪和地形没有整体收益；不继续加强。
- A03 `body_pitch_roll_ang_vel=-2.0`：去权重 roll/pitch 角速度降约 13.6%，姿态改善，但平滑性、抬脚、地形和随机化跟踪存在代价；只保留为姿态有效的纸面候选。
- A04 `body_pitch_roll_ang_vel=-1.5`：正常完成 6250 迭代、51.5M steps、60.20 分钟，最终 averaged Actor `ckpt/0005.npz`；核心回归 28 项通过。
- A04 完整窗口：去权重 roll/pitch 角速度 0.30767，较基线下降约 8.7%；跌倒率 26.16% 对基线 27.64%，posture 0.5946 对 0.5861，角跟踪 0.8307 对 0.8149。
- A04 代价：动作变化量 2.7820，对基线 2.7313；关节加速度 62712，对 62218；foot_clearance -0.2999，对 -0.2956；平均地形 L1.4380，对 L1.5833；线跟踪 0.6193，对 0.6258。平滑性、抬脚和地形没有整体改善。
- A04 六组 nominal/随机化固定指令均未跌倒，最终 `up=1.0`。nominal forward_035/08、backward_04 最终 vx 为 0.376/0.660/-0.405；随机化为 0.332/0.584/-0.350，接近或部分优于基线。A04 仍不导出、不称为整体优选。

## 抬脚轨迹证据

- 已对基线与 A04 的 nominal forward_035、forward_08 采集 500 帧脚端轨迹；摘要为 `ablations/a04-foot-trajectory-summary.json`，原始 NPZ 位于远程 `diagnostics/`。
- 两场景平均摆动峰值脚高约 3.1～3.2 cm，摆动中期目标约 7.445 cm，实际约 3.26～3.41 cm；所有中期样本均低于目标，平均缺口约 4.04～4.18 cm。
- 平地逐帧原始量级：foot_clearance 约 0.14，phase_joint_reference 随速度约 0.43～1.30；不能只按训练日志加权和选择抬脚权重。
- `swing_foot_orientation` 原始量约 1.80。MuJoCo 原生 `xmat` 证实 10 kg 踝 roll body 的 +Z 在平脚时向上，旧代码 `-body_z` 给出反向法向，使正确平脚在摆动期接近恒定满罚。参考项目也有同一负号，但当前资产的原生姿态证据优先。

## 当前实验

- A05 已于 `2026-12-11T09:50:50+08:00` 启动，PID `199520`。
- run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/a05-foot-up-sign-seed0`。
- 代码 commit：`224ecfb7b7077e6a0b9107bbc1b25da7361b9235`；诊断 commit：`8c167d497ef58b3a601a0fbb9d9578313b1731fe`。
- 唯一训练变量：`foot_up -body_z -> +body_z`；`body_pitch_roll_ang_vel` 恢复基线 -1.0，其他奖励、地形、随机化和训练结构保持基线。
- 从零、seed 0、60 分钟、独立 run、无 checkpoint 加载。29 项核心回归通过，包含新增原生 MuJoCo 平脚法向契约。
- 启动前再次确认 GPU 无训练进程；启动后已确认 PID 对应 `roborigo_rl_jax.train`。`config.json`、launcher、patch、PID 和 `started_at` 均已保存。

## Viewer 与下一步

- 当前 viewer 仍为 L5 `0008` / iteration 9350 / averaged Actor；A01～A04 均未作为整体优选模型导出。
- 下一轮：若 A05 仍在训练，只记录 `skipped_gpu_busy`；完成后分析完整窗口、六组固定指令和实际脚端轨迹，再决定后续单变量实验。
- 数值通过不等于步态通过；未经用户实际验收，不称最终方案。
