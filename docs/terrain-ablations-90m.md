# 90 分钟地形连续消融协议

## 基线与边界

- 部署基线保持为 `gen3-dr-aligned-reset040-seed0-3h / iteration 12450`，其 ONNX、Web 策略和部署包不被后续实验覆盖。
- 当前主线每轮训练 90 分钟，编译与收尾时间另计；任何 GPU 训练仍在运行时不得重叠启动。
- 每轮分析原始 `log.jsonl`、配置和 checkpoint，只改变一个主要变量；成功判据不是单独追求地形等级。
- 保留当前 DR、起身 AMP、完整三代平地奖励和恢复阶段逐电机额定功率超限惩罚。高频震动、约 30% 跌倒或姿态异常换来的地形提升不作为部署优点。

## R01 组合包

历史 82 个地形 run 的统一时间对照支持直接验证以下组合，而不是再花一轮只改奖励：

- 从 `0011.npz` 的 averaged Actor 初始化，源 SHA-256：`5bca974b37f6e4928185e0d673aacdfd161fc71164ab54e6218cf2987ae6894f`。
- 只加载 Actor 与观测归一化；归一化冻结在源统计量。replay、优化器、WM、Critic、AMP 判别器和课程状态全部新建。
- 地形使用 cd846cb 弱先验：`action_rate=-0.01`、`body_ang_vel=0`、`body_pitch_roll_ang_vel=0`、`foot_gait=0.25`、`feet_air_time=0.20`、`phase_joint_reference=-0.06`、`swing_foot_orientation=0`、`foot_clearance=-0.25`。
- 地形抬脚恢复速度加权的单面缺口：低于障碍目标才罚，额外抬脚不罚；平地半正弦目标和全部平地权重不变。
- 地形开启 `amp_loco_w=1.0`，`amp_w=0.5`，起身 AMP 保留；相位观测保留。
- `reset_floor=0.2`，seed 0，8192 环境，课程恢复完整 L10。

## 判定与接续

1. 与当前 DR 对齐基线在 60、90 分钟及相同迭代窗口比较地形、线/角速度跟踪、跌倒、直立、起身率、平均回合和奖励分项。
2. 同时检查 action_rate、joint_acc、roll/pitch 角速度、phase_joint_reference、foot_clearance、swing_foot_orientation、NaN/Inf、WM/梯度门控和 CCD 溢出。
3. 地形提高但平地平滑性或约 99% 起身率明显退化时，只记为训练候选；不能自动替换 12450 部署基线。
4. R01 后根据结果只隔离一个变量，例如行走 AMP、地形弱权重或初始化路线；不得把多个贡献写成已独立证明。
5. 每轮启动新的独立 run，保存 launcher、config、代码 commit、补丁、源权重哈希和启动时间。下一轮触发先分析，再启动后续 90 分钟实验；若仍在训练则稍后重查，不与其他训练重叠。

## 验证

R01 实现后完整 CPU 回归为 38 项通过；真实 `0011.npz` 额外通过逐层数组、296 维观测、21 维动作和 ODE 参数校验。测试通过不等于动态步态或实机验收通过。
