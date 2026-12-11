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

## R01B 完成结论

- run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/r01b-weak-terrain-amp-actor12450-seed0`。
- 正常完成：`it 9100`、`train_s=5421.7399`（90.36 分钟）、74,809,344 环境步，最终 checkpoint 为 `ckpt/0008.npz`；进程和 GPU 均已释放。
- 修复提交：`abeff81c82b3b3ed2c81ba4dbc5faadeecba0972`；启动前完整回归 38 项通过。
- 配置：`12450` averaged Actor-only 初始化、冻结源观测归一化、新 replay/WM/Critic/AMP 状态、地形弱先验、旧式速度加权抬脚缺口、地形 AMP=1、`reset_floor=0.2`、L10。完整三代平地奖励、DR、起身 AMP 和恢复阶段逐电机额定功率约束保持不变。
- 源权重 SHA-256：`5bca974b37f6e4928185e0d673aacdfd161fc71164ab54e6218cf2987ae6894f`。
- 完整窗口、原始奖励分项和健康检查保存在 `ablations/r01b-comparison.json`；下表每个窗口均为 500 个迭代、11 个日志样本。

| 窗口 | 地形 L | 线速度 | 角速度 | 跌倒率 | 直立比例 | 起身率 | 平均回合 |
|---|---:|---:|---:|---:|---:|---:|---:|
| R01B 60min，it 5600–6100 | 6.425 | 0.651 | 0.595 | 25.32% | 0.9788 | 98.19% | 387.1 |
| 源基线 60min，it 5750–6250 | 0.667 | 0.505 | 0.682 | 40.02% | 0.8430 | 13.02% | 533.3 |
| R01B 90min，it 8550–9050 | 7.246 | 0.644 | 0.604 | 23.73% | 0.9785 | 98.69% | 397.9 |
| 源基线 90min，it 8750–9250 | 1.089 | 0.510 | 0.670 | 40.88% | 0.8329 | 14.23% | 506.2 |
| R01B 同迭代，it 8600–9100 | 7.255 | 0.641 | 0.601 | 23.95% | 0.9785 | 98.57% | 396.6 |
| 源基线同迭代，it 8600–9100 | 1.077 | 0.504 | 0.662 | 41.64% | 0.8341 | 13.98% | 500.8 |
| **12450 部署窗口，it 12000–12500** | **1.946** | **0.672** | **0.928** | **13.89%** | **0.9754** | **99.74%** | **627.2** |

早期源基线是“从零训练”的历史窗口，而 R01B 直接继承 12450 Actor，二者起身率差异不能单独归因于弱奖励或 AMP。部署判断以 12450 成熟窗口为锚点：R01B 地形显著提高，但角速度跟踪下降约 35%，跌倒增加约 9.8 个百分点，平均回合缩短约 37%，起身率下降约 1.1 个百分点；因此只记为地形训练候选，不替换部署基线。

R01B 90 分钟与 12450 部署窗口的同定义未加权量：动作变化 `9.029 vs 3.297`，关节加速度 `169795 vs 67529`，相位关节参考偏差 `2.408 vs 0.582`。R01B 地形权重将 body roll/pitch angular velocity 和 swing-foot orientation 置零，无法从加权日志反推这两个物理量；foot clearance 的地形定义也已变为单面缺口，不把它与旧双面项作直接物理比较。R01B 的 body-orientation、posture、foot-slip 和 termination 分项也明显差于 12450；总奖励因权重与新增起身功率项不同，不作高低排名。

数值健康：全程 `nonfinite=0`、`nonfinite_env=0`、`overflow_ccd=0`、`diverged=0`、`wm_gated=0`；`gn_gated` 最大 0.02，90 分钟窗口均值约 0.00364。没有 NaN/Inf、CCD 或 WM 门控异常，少量梯度门控不是地形提升的解释。

## R02 单变量实验

- 假设：隔离地形行走 AMP 对 R01B 地形提升和步态代价的贡献。
- 唯一变量：`amp_loco_w: 1.0 -> 0.0`。其余初始化、弱地形奖励、课程、DR、完整平地奖励、优化器、seed、起身 AMP 和逐电机恢复功率约束全部保持 R01B 配置。
- 启动器：`tools/train_gen3_terrain_r02_90m.sh`；`amp_getup=1`、`amp_getup_full=1` 明确保留。
- 启动前回归：核心 34 项加任务配置 4 项，合计 38 项通过；启动器参数 diff 仅 `amp_loco_w` 一项，shell 语法检查通过。
- 首次 R02 路径失败：`runs/r02-weak-terrain-no-loco-amp-actor12450-seed0` 于 `2026-12-11T23:39:16+08:00` 启动时，从 run 内副本调用启动器使其 `cd` 到错误目录，源权重相对路径未找到；在 config 和训练日志产生前退出，不是实验效果失败，现场保留。
- 正式 R02B run：`/home/zeitvex/roborigo-rl-jax-gen3-ablations/runs/r02b-weak-terrain-no-loco-amp-actor12450-seed0`。
- 启动：`2026-12-11T23:39:34+08:00`，PID `240669`，seed 0，训练 90 分钟，编译与收尾另计；已核对唯一训练进程、GPU 占用及命令行 `amp_loco_w=0.0`、`amp_getup=1`。
- 代码与实验包提交：`b37dc6b749b46dde57207296e1a5126e197fc7b9`，已推送；run 保存 launcher、补丁、commit、源权重哈希、PID 和启动时间。
- 启动健康验证：编译 158 秒、启动 218 秒后已产生有效 `log.jsonl`；到 `it 200` 时约 1.9M 环境步，`r_amp=0` 符合行走 AMP 奖励关闭，`ampg` 仍在工作，最近窗口起身 `14/14`，`nonfinite=0`、`overflow_ccd=0`、`wm_gated=0`、`gn_gated=0`。最初几百迭代的行走 AMP ramp 尚未起效，不能据此比较 R01B/R02B 效果。
- 下一次接续：`2026-12-12 01:21:00 +08:00`，复用现有任务；仍在收尾则顺延 15 分钟。
- 完成 R02 后与 R01B 和 12450 按相同时间/迭代窗口比较；不预设关闭 AMP 一定更优，任何 GPU 训练仍在运行时不重叠启动。
