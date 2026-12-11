# 90 分钟地形消融最新状态

- 当前协议：`docs/terrain-ablations-90m.md`。
- 部署基线仍为 `gen3-dr-aligned-reset040-seed0-3h / iteration 12450`，其 ONNX、Web 策略和部署包不被后续实验覆盖。
- 旧 A01～A05 小时级协议已归档于 `docs/hourly-ablations.md`，不再作为当前调度。

## R01 当前实验

- run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/r01-weak-terrain-amp-actor12450-seed0`。
- 启动：`2026-12-11T19:54:18+08:00`，PID `235170`，seed 0，训练 90 分钟，编译与收尾另计。
- 代码：`8a3fea302571d69cec5c26f1f292473be12968d9`，分支 `gen3-hourly-ablations`，已推送。
- 配置：`12450` averaged Actor-only 初始化、冻结源观测归一化、新 replay/WM/Critic/AMP 状态、地形弱先验、旧式速度加权抬脚缺口、地形 AMP=1、`reset_floor=0.2`、L10。
- 保留：当前 DR、起身 AMP、完整三代平地奖励、恢复阶段逐电机额定功率超限惩罚。
- 源权重 SHA-256：`5bca974b37f6e4928185e0d673aacdfd161fc71164ab54e6218cf2987ae6894f`。
- 启动前完整回归：38 项通过；真实 `0011.npz` 逐层数组、296 维观测、21 维动作和 ODE 参数校验通过。
- run 中已保存 launcher、config、代码 commit、补丁、源权重哈希、PID 和启动时间。

## 下一次接续

- 一次性本地定时检查：`2026-12-11 21:40:27 +08:00`。
- 若训练或收尾仍未结束，只记录进度并安排 15 分钟后重查，不重叠启动。
- 若已结束，按协议完成同时间窗对比和风险检查，再只改一个主要变量启动下一轮 90 分钟实验。
- 地形提高但平地平滑性、姿态或约 99% 起身率明显退化时，只记为训练候选，不自动替换 12450。
