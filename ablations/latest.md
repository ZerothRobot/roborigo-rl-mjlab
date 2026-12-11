# 90 分钟地形消融最新状态

- 当前协议：`docs/terrain-ablations-90m.md`。
- 部署基线仍为 `gen3-dr-aligned-reset040-seed0-3h / iteration 12450`，其 ONNX、Web 策略和部署包不被后续实验覆盖。
- 当前主仓库：`C:\Users\admin\Documents\ZerothRobot\roborigo-rl-jax`，分支 `gen3-hourly-ablations`；`roborigo-rl-jax-gen3-ablations` 为 detached worktree 和远程训练镜像名称。

## R01 启动失败结论

- run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/r01-weak-terrain-amp-actor12450-seed0`。
- 启动：`2026-12-11T19:54:18+08:00`；在首轮 collect 失败，`log.jsonl` 为 0 字节，无 checkpoint、无训练指标，不能与 12450 做训练效果比较。
- 错误：`INVALID_ARGUMENT: Attempt to donate the same buffer twice in Execute()`。
- 根因：Actor-only 加载让 `pi` 与 `avg` 指向同一组 JAX buffer，JIT donation 重复接收同一 buffer。
- 失败目录、launcher 和堆栈完整保留，不覆盖、不将其计为完成一轮实验。

## R01B 当前实验

- run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/r01b-weak-terrain-amp-actor12450-seed0`。
- 启动：`2026-12-11T21:47:58+08:00`，PID `238042`，seed 0，训练 90 分钟，编译与收尾另计。
- 启动健康验证：已越过首轮 collect，产生有效 `log.jsonl`；到 `it 200` 时约 1.9M 环境步，`nonfinite=0`、`overflow_ccd=0`、`wm_gated=0`，最近窗口起身 `15/15`。这只是启动检查，不是效果结论。
- 修复提交：`abeff81c82b3b3ed2c81ba4dbc5faadeecba0972`，已推送；live Actor 深拷贝为独立 buffer，并新增实际 JIT donation 回归。
- 启动前完整回归：38 项通过。
- 实验配置与 R01 完全不变：`12450` averaged Actor-only 初始化、冻结源观测归一化、新 replay/WM/Critic/AMP 状态、地形弱先验、旧式速度加权抬脚缺口、地形 AMP=1、`reset_floor=0.2`、L10。
- 保留当前 DR、起身 AMP、完整三代平地奖励和恢复阶段逐电机额定功率超限惩罚。
- 源权重 SHA-256：`5bca974b37f6e4928185e0d673aacdfd161fc71164ab54e6218cf2987ae6894f`。
- run 中已保存 launcher、config、代码 commit、补丁、源权重哈希、PID 和启动时间。

## 判定与接续

- 首先确认 R01B 越过 R01 的首轮 collect 失败点并产生有效 `log.jsonl`，再让 90 分钟计时继续。
- 完成后与 12450 基线按相同时间/迭代窗口比较；地形提高但平地平滑性、姿态或约 99% 起身率明显退化时，只记为训练候选。
- 后续每轮只改一个主要变量，任何 GPU 训练仍在运行时不重叠启动。
- 下一次接续：复用现有「90分钟地形消融接续」，触发时间 `2026-12-11 23:30:33 +08:00`；仍在收尾则顺延 15 分钟。
