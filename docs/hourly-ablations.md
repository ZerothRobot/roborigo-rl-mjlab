# L5 小时级连续消融协议

> 历史 A01～A05 协议存档。当前地形主线已改为 90 分钟连续消融，执行 `docs/terrain-ablations-90m.md`；部署基线 `12450` 不被覆盖。

## 目标与边界

目标是在 10 kg 机器人、完整三代平地奖励、0319 地形课程 + WM/Critic + PPO/BPTT、最高 L5 的基线上，迭代出用户实际可验收的步态。首要问题是抖动、姿态和抬脚，不把 reward、地形等级或数值回归单独视为成功。

- 基线提交：`a4a58a9`；三代地形初版：`53d0246`。
- 本地工作区：`C:\Users\admin\Documents\ZerothRobot\roborigo-rl-jax-gen3-ablations`。
- 远程工作区：`/home/zeitvex/roborigo-rl-jax-gen3-ablations`。
- 当前 3 小时基线保留在 `/home/zeitvex/roborigo-rl-jax-gen3-terrain10kg/runs/gen3-terrain10kg-l5-3h-seed0`，不得覆盖或自动停止。
- 每次实验从零训练 60 分钟，默认 seed 0；不加载 B1、三代平地或 L5 权重。
- 每轮只改一个主要变量。随机化不得超过 v5arm；资产保持 10 kg，左肘默认 -0.60、右肘 +0.60。
- 不修改原 `roborigo-web`；不通过部署滤波掩盖训练步态问题。

## 已确认的历史证据

- `8ee8d8f` 是三代原生平地奖励参考。用户认为三代奖惩最好用，后续平地奖励不能替代它。
- `c27c476` 及 12 月 1–2 日提交提供 0319 地形课程、WM/Critic 和 PPO+BPTT 框架。
- `c6b7614` 的 B1 浏览器数值回归通过，但用户实际否决其抖动和姿态；后续还确认其肘默认角符号与 10 kg 资产不一致。
- 旧纯 BPTT 地形模型曾靠高频震动移动，已否决。不要仅因其地形等级高就恢复该路线。
- 当前 L5 在 9350 迭代附近：跌倒约 27.7%、lin 约 0.616、ang 约 0.816、平均地形约 L2.21；`action_rate` 约 -0.426、roll/pitch 角速度惩罚约 -0.339、相位关节参考约 -0.299。地形和跟踪改善不能抵消这些风险信号。
- 近十天主要 Git 节点包括 `969bbd5`（地形适应抬脚）、`a273062`（课程）、`8882c93`（十级地形）、`ecb3beb`（地形进入 WM/Critic）、`e875f29`（延迟）、`280af6a`（平地/地形预设）、`cead8ba`（腿部内收）、`9ca4b14`（地形屏蔽相位）、`c02849c`（地形 AMP）、`bf26c0b`（WM/Critic 消融）、`856f932`（Critic bootstrap 门控）、`53d0246` 和 `a4a58a9`。

## 参考资料使用方式

每轮先查本地训练日志和 Git 历史，再按需查参考项目，不盲目照搬参数。优先参考：

- `C:\Users\admin\Documents\ZerothRobot\roborigo-rl-mjlab`
- `C:\Users\admin\Documents\ZerothRobot\origo-rl-mjlab`
- `C:\Users\admin\Documents\ZerothRobot\terrain-grounded-imagination`
- `C:\Users\admin\Documents\ZerothRobot\legged_lab`
- `C:\Users\admin\Documents\ZerothRobot\mjlab`
- `C:\Users\admin\Documents\ZerothRobot\holosoma`

远程日志使用 `/home/zeitvex/roborigo-rl-jax*/runs/*/log.jsonl`，重点比较相同训练时间、相同迭代窗口，而非只比较最终一点。

## 每次触发的工作流

1. 读取本文件、`ablations/history.jsonl`（若存在）、最近实验报告和当前 Git 状态。不得丢弃已有修改；先完成或提交上一轮遗留工作。
2. 用 `pgrep -af '[r]oborigo_rl_jax.train'` 检查远程 GPU 训练。任何训练仍在运行时不启动新实验，只分析日志并记录 `skipped_gpu_busy`。当前 3 小时基线存在期间同样等待。
3. 若上一轮 60 分钟实验已结束，分析其逐 50 迭代日志、checkpoint 和 launcher。检查 NaN/Inf、梯度门控、CCD 溢出、跌倒、直立、lin/ang、地形等级、到边率，以及 action_rate、joint_acc、roll/pitch 角速度、phase_joint_reference、foot_clearance、swing_foot_orientation。
4. 对候选 checkpoint 运行 `roborigo_rl_jax.eval_fixed_command`，至少包含 stand、forward_035、forward_08、backward_04、lateral_03、yaw_08；nominal 与常规随机化结果分开记录。纸面优秀者可导出浏览器预览，但不得宣称数值通过等于步态通过。
5. 依据上一轮结果选择下一项单变量修改，运行核心回归并提交本地代码。远程目录只是无 `.git` 的训练镜像：只同步本轮明确变更的文件，并把本地 commit、`git diff` 补丁和 config 随 run 保存。在实验记录中写明假设、唯一变量、commit、run、seed 和启动时间。
6. 用独立 run 目录后台启动 `tools/train_gen3_ablation_1h.sh`，记录 PID，然后结束本次触发，不原地等待 60 分钟。下一次触发再分析它。
7. 将每次触发（包括 GPU 忙而跳过）追加到 `ablations/history.jsonl`，并更新 `ablations/latest.md`。记录成功、失败和无效结论，避免重复走已否决路线。

## 启动模板

```bash
cd /home/zeitvex/roborigo-rl-jax-gen3-ablations
run=runs/a01-action-rate-030-seed0
mkdir -p "$run" .tmp
nohup bash tools/train_gen3_ablation_1h.sh "$run" 0 > "$run/launcher.log" 2>&1 &
echo $! > "$run/pid"
```

`--minutes 60` 是训练时长，编译与收尾会额外耗时。若自己的实验在下一次触发时仍未结束，先检查日志，不与其他训练重叠；只有确认 PID 属于本队列且明显超过合理收尾时间，才可停止该队列自己的进程。绝不自动停止用户的其他训练。

## 初始实验队列

- A01：`action_rate -0.15 -> -0.30`，其余不变，从零、seed 0、60 分钟。检验动作变化率约束不足是否为当前抖动主因。
- A02 不预设固定值：若 A01 有改善但不足，可继续单变量加强 action_rate；若无改善或明显伤害步态，回到 -0.15，根据证据在 joint_acc、roll/pitch 角速度或相位关节参考中只选一项。
- 抬脚专项必须先解释当前 `foot_clearance`、`phase_joint_reference` 和 `swing_foot_orientation` 的相对量级及实际脚端轨迹，再决定改目标、权重或公式；不能直接堆奖励。
- WM/Critic/PPO 结构消融放在奖励量级与固定指令表现有清楚结论之后。纯 BPTT 高频震动已是负证据。
- 有希望的变体再用不同 seed 复验，并在平地、后退、侧移、转向和 L5 地形上验收。

## 判定原则

- 不用单一加权总分掩盖退化。平滑性、姿态、抬脚、跟踪和地形分别列出，与相同时间/迭代窗口的基线对比。
- 任一变体若依赖高频动作获得地形或跟踪提升，即使 reward 更高也判为失败。
- 没有固定指令数据、数值回归和实际动态预览时，只能称“纸面候选”，不能称“最终方案”。
- 最终方案需要用户实际查看并认可；队列持续迭代，不自动把某一轮标记为用户已验收。
