# 跌倒自起＋全向行走统一 AMP 数据与训练设计

## 目标

在 `Roborigo-AMP-Flat-Recovery` 上实现"全向行走 + 跌倒自起"统一 AMP 策略。首轮目标是让
恢复分支使用正确的 Roborigo 数据，排除此前统一策略失败的数据来源问题；算法框架、奖励与
延迟 reset 配方沿用现有实现，不重写 AMP。

## 数据审计结论

| 数据 | 结论 |
|---|---|
| 旧 `amp_recovery/fallAndGetUp_1..6.npz` | 与 `/home/zero/Edu3/rl_mjlab/.../amp_recovery/` 同名文件 **MD5 完全一致**，是 Edu3 机器人数据；根高约 0.50–0.51 m，Roborigo 站立根高约 0.36–0.39 m |
| 旧 `amp_omni/*.npz` | 由 `roborigo-retarget` 的 `walk_roborigo.csv` 等导出（帧数/关节/机体逐项一致）；但 CSV 生成于 2026-10-16，早于本轮全身约束，且源帧（50/60/100 Hz）被统一标成 `fps=30` 而未重采样 |
| 新跌倒自起 | `amp_fallAndGetUp1_subject1_from_g1_optimized_roborigo.csv`，2575 帧、50 Hz、21 关节、28 列；含约 8 个 fall→getup 周期 |

### 行走数据重导出效果

同一批 E1 源动作经当前 Roborigo 重定向管线重导出后，可视网格对地穿透：

| 片段 | 旧最大穿透 | 旧 >5 mm 帧 | 新最大穿透 | 新 >5 mm 帧 |
|---|---:|---:|---:|---:|
| `walk` / `walk_moving` | 1.58 cm | 554 | 0.00 cm | 0 |
| `run` | 1.66 cm | 238 | 0.03 cm | 0 |
| `run_mirror` | 2.04 cm | 211 | 0.02 cm | 0 |
| `turn` / `turn_trim` | 1.60 cm | 119 | 0.00 cm | 0 |
| `turn_l` | 0.57 cm | 2 | 0.00 cm | 0 |
| `turn_r` / `turn_rl` | 0.87 cm | 24 / 26 | 0.00 cm | 0 |
| `side*` | 0.40–0.46 cm | 0 | 0.00 cm | 0 |
| `stand` | 0.00 cm | 0 | 0.00 cm | 0 |

新数据保留源帧率（50/100/59.9988 Hz），由 `AMPLoader` 按文件插值到 0.02 s 策略步长。
`scripts/validate_amp_motion.py` 会拒绝缺少 `joint_names`／`body_names`、关节超限或
`joint_vel` 与 `gradient(joint_pos, 1/fps)` 不一致的文件；旧 Edu3 数据在该校验下失败。

## 数据组织

```text
assets/motions/
├── roborigo/
│   ├── amp_omni/                       # 旧 14 段，仅 SOTA 回放/A-B
│   ├── amp_omni_20261023/              # 新 14 段，源帧率 50/100 Hz
│   └── amp_recovery_roborigo_20261023/    # 新 8 段，50 Hz
└── edu3_legacy/amp_recovery/           # 旧 6 段 Edu3，仅归档
```

新恢复片段由 `roborigo-retarget/tools/export_amp_motion.py` 按根高切分：

- 站立阈值 0.30 m，合并间隔 30 帧，最短片段 60 帧；
- 每个片段从上一段站立结束（跌倒开始）到当前站立结束；
- 输出 `joint_pos`、`joint_vel`、12 个 AMP 机体、`fps`、`joint_names`、`body_names`。

## 加载与训练入口

1. `AMPLoader` 为每个 npz 保存 `frame_dt = 1/fps`，`_interp_frames` 与 `_sample_times`
   使用该文件的帧步长；`amp_transition_dt=0.02` 保持连续时间插值。
2. `amp_motion_files=(amp_omni_20261023, amp_recovery_roborigo_20261023)`；
   `amp_motion_labels`/`amp_motion_weights` 为 14 段行走 + 8 段 getup。
3. `MotionResetManager` 新增 `recovery_frame_max_height`；恢复 reset 只使用根高
   < 0.30 m 的帧，避免从片段末尾站立帧开始。
4. `max_delay_steps=500`（10 s @ 50 Hz）覆盖新片段最长 8.5 s 的 getup；
   `delay_reset_env_ratio=0.4`、`delay_warmup_env_steps=2000*24` 沿用现有配方，
   训练后再按实际起身成功率调整。

## 训练与验收

- 先 smoke：4 环境 × 1 轮，检查数据加载、标签/权重长度、混合 fps、高度过滤与
  `DelayedTerminationManager` 安装。
- 全量：4096 环境 × 20000 轮，每 500 轮保存；标签维度为 6（walk/run/turn/side/stand/getup），
  不能直接加载 5 标签的 walk-only 检查点。
- 评测：固定协议下统计
  1. 从随机跌倒帧 reset 后的起身成功率（根高回到 > 0.30 m 且保持若干秒）；
  2. 站立/中低速行走的线速度与偏航跟踪误差；
  3. 恢复窗口内的非法接触、自碰撞与摔倒次数。
- 对照：旧 Edu3 恢复数据训练结果（若保留日志）、walk-only SOTA。

当前状态（2026-10-23 12:49 启动）：

| 项目 | 值 |
|---|---|
| 命令 | `python scripts/train.py Roborigo-AMP-Flat-Recovery --env.scene.num-envs 4096 --agent.max-iterations 20000 --agent.save-interval 500 --gpu-ids '[0]'` |
| 日志 | `logs/amp_recovery_4096x20000.log` |
| 运行目录 | `logs/rsl_rl/roborigo_amp_recovery/2026-10-23_12-49-30/` |
| smoke | 4 环境 × 1 轮通过；14 段行走 + 8 段恢复加载正常 |
| 预计耗时 | 约 18 h（按 3.2 s/iteration，4096 环境） |

前 2000 轮不启用恢复 reset（`delay_warmup_env_steps=48000` 个控制步）；恢复在
2000 轮与风格退火同时开始。训练结束后再按实际起身成功率调整 delay ratio、窗口与
恢复奖励权重。

### 阶段性结果（2026-10-23 14:29）

| 指标 | `model_0` | `model_500` | `model_1500` | 训练第 1699 轮 |
|---|---:|---:|---:|---:|
| 32 环境 × 500 步，线速度误差均值 | 0.352 m/s | 0.177 m/s | **0.141 m/s** | — |
| 32 环境 × 500 步，偏航误差均值 | 0.434 rad/s | 0.598 rad/s | **0.490 rad/s** | — |
| 训练 episode 长度 | — | 848 步 | 979 步 | **989 步** |
| 训练 reward | — | −3.76 | +25.44 | **+26.77** |
| `getup_progress`／`getup_supported` | 0 | 0 | 0 | 0 |
| `mean_delay_steps` | 0 | 0 | 0 | 0 |

结论：行走跟踪已明显优于随机初始化；偏航误差从 `model_500` 的 0.598 降到
`model_1500` 的 0.490，训练第 1699 轮的 `track_ang_vel_z` 奖励为 0.294（walk-only
同阶段 0.408），仍有差距但在收敛。恢复项保持 0 是因为尚未到 2000 轮 warmup 结束，
不能据此判断恢复能力。

## 已知限制

- 新行走数据由 E1 21-DoF 源重导出；E1 源没有独立 toe body，足部接触只使用
  ankle→`foot_end` 映射，脚趾接触未单独建模。
- 新恢复序列是单人一次长录制切分，多样性低于多段独立录制；后续可加入更多 subject。
- 数据修复不等于策略一定收敛；warmup、delay ratio、恢复奖励权重仍可能需要重新标定。
