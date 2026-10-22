# Origo SOTA Baselines（效果展示线）

本目录存放 **Origo 任务的 SOTA 参考检查点副本**，供
[`scripts/play.py`](../scripts/play.py) 快速播放 / Viser 查看。

- 每个子目录一个任务族（`baselines/<key>/`），其中 `model_*.pt` 即
  [`src/origo_rl_mjlab/baselines.py`](../src/origo_rl_mjlab/baselines.py)
  注册表里 `checkpoint` 字段指向的文件。
- 这批权重是迁移前仓库的 SOTA 副本（目录前缀 `edu3_*_sota` → `origo_*_sota`），
  已逐个实测可加载进下表登记的任务并跑出动作。本次 IMU 资产接入后，速度与跟踪
  两个条目的 `task_id` 改为旧观测变体（`Origo-Flat-No-IMU` /
  `Origo-Tracking-Full-State`），需重新实测加载。
- 下方 **log** 列是**来源标注**，指向**迁移前仓库**的 `logs/` 目录（因此保留了
  那里的原始目录名）。本仓库不含 `logs/`，所以 [`scripts/sync_baselines.py`](../scripts/sync_baselines.py)
  对这些条目会打印 `[missing]` 并跳过；该脚本的用处是把**本仓库新训出来的 SOTA**同步成副本。

## 清单

| key | 任务 (task_id) | iter | 模型副本 | log 相对路径（来源标注） |
| --- | --- | --- | --- | --- |
| `origo-getup-progress-sota` | `Origo-GetUp` | 4999 | `origo_getup_progress_sota/model_4999.pt` | `logs/rsl_rl/edu3_nqj13_getup_noamp_progress/2026-09-24_16-11-46_progress_pose_effort_v2_4096x5000_20260924/model_4999.pt` |
| `origo-amp-walk-sota` | `Origo-AMP-Flat` | 31699 | `origo_amp_walk_sota/model_31699.pt` | `logs/rsl_rl/edu3_nqj13_amp/2026-09-18_17-36-08_expC2_lerp085_resume/model_31699.pt` |
| `origo-velocity-walk-sota` | `Origo-Flat-No-IMU` | 9999 | `origo_velocity_walk_sota/model_9999.pt` | `logs/rsl_rl/edu3_nqj13_velocity/2026-08-31_03-49-28/model_9999.pt` |
| `origo-tracking-walk-sota` | `Origo-Tracking-Full-State` | 7000 | `origo_tracking_walk_sota/model_7000.pt` | `logs/rsl_rl/edu3_nqj13_tracking/2026-08-31_03-18-28/model_7000.pt` |

## 说明

- **渐进式倒地自起**（`Origo-GetUp`）：4096 环境训练 5000 iter。固定种子 128 环境
  评估，严格起身成功率 128/128，中位起身时间 0.62 s，默认站姿关节 RMSE 0.045 rad。
  该检查点来自迁移前的 Progress 配方，现登记到合并后的 `Origo-GetUp`。
- **AMP 行走**（`Origo-AMP-Flat`）：对抗运动先验速度跟踪策略，当前 AMP 任务最优
  模型，完整训练 31699 iter。配方为**风格奖励退火**（lerp=1.0 至 iter 2000，
  2000-2500 线性退至 0.85）——解决早期风格锚定站桩问题。无头评测：
  vx=0.5→0.73、vx=0.8→0.84、vx=0.3→0.60、wz=0.5→0.48，站立安定。
- **标准速度行走**（`Origo-Flat-No-IMU`）：非 AMP 的 PPO 速度跟踪策略，完整训练
  9999 iter。检查点不含 base 角速度/线速度观测，因此回放到 No-IMU 变体。
- **运动模仿跟踪**（`Origo-Tracking-Full-State`）：BeyondMimic 全身运动跟踪策略，
  最新一次完整训练（7000 iter）。检查点使用旧的锚点位置观测，因此回放到
  Full-State 变体；回放使用任务默认动作
  `src/origo_rl_mjlab/assets/motions/origo/amp_omni/walk.npz`。

### 未携带的历史文件

- `model_8800.pt`（AMP，2026-09-01 run）：其 actor 观测为 **276 维**，与当前 AMP
  任务的 **360 维**布局结构不兼容（加载会报 `size mismatch`），故未携带。
- `model_15500.pt`（dance）：其对应任务未注册，且所要求的
  `dance1_subject2.npz` 动作文件不存在，故未携带。

## 使用

```bash
conda activate origo_mjlab
cd origo-rl-mjlab

# 列出全部基线
python scripts/play.py --list-baselines

# 直接播放某个 SOTA（任务 id 与检查点自动从注册表解析）
python scripts/play.py --baseline origo-getup-progress-sota --viewer viser
python scripts/play.py --baseline origo-amp-walk-sota --viewer viser
python scripts/play.py --baseline origo-velocity-walk-sota --viewer viser
python scripts/play.py --baseline origo-tracking-walk-sota --viewer viser

# Viser 运行中可在 Controls 的 Baselines 面板下拉并点击 Load 热切换同任务检查点
```
