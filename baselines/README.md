# RoboRigo SOTA Baselines（效果展示线）

本目录存放 **RoboRigo 任务的 SOTA 参考检查点副本**，供
[`scripts/play.py`](../scripts/play.py) 快速播放 / Viser 查看。

- 每个子目录一个任务族（`baselines/<key>/`），其中 `model_*.pt` 即
  [`src/roborigo_rl_mjlab/baselines.py`](../src/roborigo_rl_mjlab/baselines.py)
  注册表里 `checkpoint` 字段指向的文件。
- 当前只登记 1 条：平地全向 AMP 行走。它按现行执行器参数训练（腿 25 N·m、
  髋侧摆/偏航与躯干 10 N·m、踝 10 N·m，取值来自 `roborigo-description`），
  因此评测结论与当前仿真、实机力矩一致。
- 只登记在当前执行器参数下训练的检查点，因此基线结论（跟踪误差、稳定性）
  可直接与当前仿真、实机对照。

## 清单

| key | 任务 (task_id) | iter | 模型副本 |
| --- | --- | --- | --- |
| `roborigo-amp-walk-sota` | `RoboRigo-AMP-Flat` | 18000 | `roborigo_amp_walk_sota/model_18000.pt` |

## 说明

- **AMP 全向行走**（`RoboRigo-AMP-Flat`）：4096 环境训练 20000 轮，每 500 轮保存。
  配方为**风格奖励退火**（lerp=1.0 至 iter 2000，2000-2500 线性退至 0.85）。
- **选择规则**：候选取自该次训练的 14000–19999 轮，按固定协议评测（128 环境 ×
  2500 步、确定性策略、关闭观测噪声），先比摔倒次数、再比跟踪误差。18000 轮在
  候选中摔倒最少（32 万环境步 1 次），跟踪误差与最低者相差在噪声内。
- **评测结论**（同一协议）：线速度误差 0.232 m/s，偏航误差 0.436 rad/s；
  站立与中低速跟踪正常。前进约 1.1 m/s 与大幅转向存在欠跟踪，原因是腿/踝关节
  力矩饱和（`|vx| > 0.9 m/s` 时约 30% 步数达到力限），属资产能力边界。
- **来源**：`logs/rsl_rl/roborigo_amp/2026-10-22_22-26-49_amp_flat_4096x20000/model_18000.pt`，
  [`scripts/sync_baselines.py`](../scripts/sync_baselines.py) 可从该路径重新复制。

## 使用

```bash
conda activate roborigo_mjlab
cd roborigo-rl-mjlab

# 列出全部基线
python scripts/play.py --list-baselines

# 直接播放 SOTA（任务 id 与检查点自动从注册表解析）
python scripts/play.py --baseline roborigo-amp-walk-sota --viewer viser

# Viser 运行中可在 Controls 的 Baselines 面板下拉并点击 Load 热切换同任务检查点
```
