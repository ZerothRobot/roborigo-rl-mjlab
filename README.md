# roborigo-rl-mjlab

**RoboRigo 强化学习训练后端 A** —— 基于 [mjlab](https://github.com/mujocolab/mjlab) **1.2.0** + MuJoCo-Warp。

本仓库定义 RoboRigo 的训练任务（速度跟踪、动作跟踪、起身、AMP 行走/恢复）、奖励函数与环境配置。
框架（mjlab / MuJoCo-Warp / RSL-RL）通过依赖获取；机器人关节与执行器数值以
[`roborigo-description`](../roborigo-description) 为权威取值。

---

## 职责

| 做什么 | 边界（归属仓库） |
|---|---|
| 定义 RoboRigo 的速度跟踪 / 动作跟踪 / 起身 / AMP 任务 | mjlab 框架代码 → 上游 mjlab |
| 定义奖励、观测、终止条件、课程学习 | 机器人描述的权威取值 → `roborigo-description` |
| 定义机器人资产接入（MJCF + mesh 本地副本）与环境配置 | 动作重定向 → `roborigo-retarget`（**本仓库不含重定向**） |
| 训练、评估、导出策略 | 实机部署 → `roborigo-deploy` |

---

## 依赖

```toml
[project]
dependencies = [
    "mjlab==1.2.0",
    "mujoco==3.5.0",
    "mujoco-warp==3.5.0",
    "warp-lang==1.12.1",
    "scipy>=1.16.0",
]
```

| 依赖 | 角色 |
|---|---|
| [mjlab](https://github.com/mujocolab/mjlab) 1.2.0 | 中立 RL 框架（Apache-2.0）：环境、管理器、任务注册表、RL 封装 |
| [MuJoCo-Warp](https://github.com/google-deepmind/mujoco_warp) | GPU 加速物理后端 |
| [RSL-RL](https://github.com/leggedrobotics/rsl_rl) `rsl-rl-lib` 5.0.1 | PPO 实现（由 mjlab 1.2.0 决定版本） |
| [`roborigo-description`](../roborigo-description) | 机器人描述的权威来源（关节顺序/限位/执行器参数） |

**运行时不依赖 `roborigo-description`**：MJCF 与 mesh 以本地副本形式携带在本仓库内
（见「关键设计 · 资产」）。机器人描述的取值以 `roborigo-description` 为准。

---

## 环境准备

```bash
conda create -y -n roborigo_mjlab python=3.11
conda activate roborigo_mjlab
python -m pip install -U pip setuptools wheel
python -m pip install -e .        # 在仓库根目录执行
```

版本自检：

```bash
python -c "import mjlab, importlib.metadata as m; print('mjlab', m.version('mjlab'))"
```

---

## 任务

| 任务 ID | 类型 | 实验名（日志目录） |
|---|---|---|
| `RoboRigo-Flat` | 平地速度跟踪（含 IMU 陀螺） | `roborigo_velocity` |
| `RoboRigo-Flat-No-IMU` | 平地速度跟踪（旧观测，无 IMU） | `roborigo_velocity` |
| `RoboRigo-Tracking` | 动作跟踪（可部署观测，含 IMU 陀螺） | `roborigo_tracking` |
| `RoboRigo-Tracking-Full-State` | 动作跟踪（旧的全状态观测） | `roborigo_tracking` |
| `RoboRigo-Tracking-No-State-Estimation` | `RoboRigo-Tracking` 的兼容别名 | `roborigo_tracking` |
| `RoboRigo-GetUp` | 起身（合并为一个任务，渐进式配方） | `roborigo_getup` |
| `RoboRigo-AMP-Flat` | AMP 全向行走 | `roborigo_amp` |
| `RoboRigo-AMP-Flat-Recovery` | AMP 跌倒起身 | `roborigo_amp_recovery` |

日志写入 `logs/rsl_rl/<实验名>/<时间戳>/`，同时输出 `params/env.yaml`、
`params/agent.yaml`（当次配置快照）与 `model_*.pt`。

---

## 使用

```bash
conda activate roborigo_mjlab
cd roborigo-rl-mjlab

# 列出任务（含 mjlab 自带任务）
python scripts/list_envs.py

# 训练（默认 4096 环境）
python scripts/train.py RoboRigo-Flat
python scripts/train.py RoboRigo-Flat --env.scene.num-envs 4 --agent.max-iterations 1 --gpu-ids '[0]'   # 冒烟

# 训练动作跟踪任务必须显式给出参考动作（motion_file）
python scripts/train.py RoboRigo-Tracking \
    --motion-file src/roborigo_rl_mjlab/assets/motions/roborigo/amp_omni/walk.npz

# 回放 / 可视化
python scripts/play.py RoboRigo-Flat --checkpoint-file logs/rsl_rl/roborigo_velocity/<run>/model_5000.pt
python scripts/play.py RoboRigo-Tracking --agent zero      # 只看参考动作

# 效果展示线：列出 / 直接播放 SOTA
python scripts/play.py --list-baselines
python scripts/play.py --baseline roborigo-amp-walk-sota --viewer viser

# 任务参数总览
python scripts/train.py RoboRigo-Flat --help
```

不需要设置 `PYTHONPATH=.`：`rsl_rl_amp` 位于 `src/` 下并随本包一起安装
（`pip install -e .`），`import rsl_rl_amp` 与 `import roborigo_rl_mjlab` 都由安装解析。

---

## 目录结构

```
roborigo-rl-mjlab/
├── pyproject.toml
├── README.md
├── baselines/                # 效果展示线：SOTA 检查点副本（1 个）+ 清单 README
├── scripts/
│   ├── train.py            # 训练入口（含 --init-checkpoint 仅权重热启动）
│   ├── play.py             # 回放 / Viser 可视化（含 --list-baselines / --baseline）
│   ├── eval_amp_recovery.py # 起身成功率 / 行走跟踪评测
│   ├── validate_amp_motion.py # AMP npz 元数据、帧率、关节限位与数值校验
│   ├── sync_baselines.py   # 把 logs/ 里新训出的 SOTA 同步成 baselines/ 副本
│   └── list_envs.py        # 列出任务
└── src/
    ├── rsl_rl_amp/         # AMP 专用隔离运行器（自 rsl_rl 2.3.1 血统，逐字保留）
    └── roborigo_rl_mjlab/
        ├── __init__.py     # SRC_PATH
        ├── baselines.py    # SOTA 检查点注册表（1 条，见下）
        ├── assets/
        │   ├── robots/roborigo/   # roborigo_constants.py + mjcf/roborigo.xml + meshes/*.STL
        │   └── motions/roborigo/  # amp_omni(14, walk SOTA) + amp_omni_20261023(14)
        │                       # + amp_recovery_roborigo_20261023(8)
        │                       # + ../edu3_legacy/amp_recovery(6, 已归档不加载)
        └── tasks/
            ├── velocity/config/roborigo/    # RoboRigo-Flat
            ├── tracking/config/roborigo/    # RoboRigo-Tracking（含 No-State-Estimation）
            ├── getup/config/roborigo/       # RoboRigo-GetUp（合并为一个任务）
            └── amp_loco/config/roborigo/    # RoboRigo-AMP-Flat / -Recovery
```

任务注册方式与源仓库一致：`scripts/*.py` 里显式 `import roborigo_rl_mjlab.tasks`，
由 `tasks/__init__.py` 的 `import_packages` 递归导入各 `config/roborigo` 子包。
**不声明** `mjlab.tasks` 入口点（理由见下）。

---

## 关键设计

### 框架代码副本（本阶段的取舍）

本阶段的目标是**优先保证迁移后的训练可用性**，与源仓库 `rl_mjlab` 保持一致的
mjlab **1.2.0** 技术栈（暂不升级到 1.6.0）。因此 `src/roborigo_rl_mjlab/tasks/` 下
保留了一部分 mjlab 1.2.x 时期的框架代码（`velocity_env_cfg.py`、
`tracking_env_cfg.py`、若干 `mdp/*`、两个 runner 等，约 2700 行）。

代价是：将来升级 mjlab 时，这些副本需要逐项合并。若要改为"只依赖上游"，需要
针对新版 API 重写这一层。

### 关节顺序的权威来源

策略输出的动作维度顺序**以** `roborigo-description` 的 `JOINT_NAMES` **为准**：

```python
from roborigo_description import JOINT_NAMES, get_action_scale, get_joint_limits
```

关节顺序与限位以该包的取值为准。

**仓库内部自检**：`assets/robots/roborigo/roborigo_constants.py` 在导入期断言"MJCF 的
21 个铰链关节顺序 == 代码里的 `ROBORIGO_JOINT_NAMES`"。顺序错位不会抛任何异常、
只会静默训出无效策略，所以这里直接 fail-fast。这是**本仓库内部**的一致性检查，
不涉及与其他仓库的比较。

### 资产：本地副本

`assets/robots/roborigo/` 携带 `mjcf/roborigo.xml` + `meshes/*.STL` 的本地副本，取自
`roborigo-description` 的权威资产。副本为**原样拷贝**：未改动 `<option>`；根 body 与
权威资产一致置于站立高度 `pos="0 0 0.368"`（默认位形足底落在 `z=0`），worldbody
不含 floor 等场景几何，地面由本仓库的 terrain 提供。

权威 MJCF 已包含 `imu` site、`imu_quat` `framequat` 及 `imu_ang_vel` / `imu_lin_vel` /
`imu_lin_acc` 三个 sensor，因此任务可以使用 `robot/imu_ang_vel`。训练 reset 使用
`roborigo-description` 中的 `base_position=0.3617`；MJCF 默认根站立高度 `0.368` 用于零关节角位形。
本仓库仍不引入脚底
site，脚底相关观测与奖励继续不启用。

### 观测与奖励：与源仓库逐项一致

任务配置（含奖励权重、std、指令范围、超参）**逐项沿用源仓库 `rl_mjlab` 的取值**，
未做重新标定。当前差异仅来自 IMU 与脚底 site：

- 速度任务：actor 的 `base_ang_vel` 读 `robot/imu_ang_vel`；critic 另保留
  `base_lin_vel`（`robot/imu_lin_vel`，仿真线速度）。
- 跟踪任务：主任务 `RoboRigo-Tracking` 使用可部署观测契约，保留 IMU 陀螺，去掉
  不可测的 `motion_anchor_pos_b` 与 `base_lin_vel`；旧的全状态观测保留为
  `RoboRigo-Tracking-Full-State`。
- 因缺少脚底 site，`foot_*`、`foot_clearance`、`foot_slip`、`soft_landing`、
  `angular_momentum` 等观测项与奖励项仍不启用。

> **兼容性**：速度任务 actor 增加 3 维 `base_ang_vel`（观测维度 71 → 74）；
> `RoboRigo-Tracking` 的观测组成由“锚点位置 + 锚点姿态”改为“IMU 陀螺 + 锚点姿态”，
> 维度仍为 114 但语义不同。两类旧检查点都不能直接复用于新任务；速度旧观测用
> `RoboRigo-Flat-No-IMU` 回放，跟踪旧观测用 `RoboRigo-Tracking-Full-State` 回放。

当前观测维度（actor / critic）：

| 任务 | actor | critic |
|---|---|---|
| `RoboRigo-Flat` | 74 | 77 |
| `RoboRigo-Flat-No-IMU` | 71 | 71 |
| `RoboRigo-Tracking` | 114 | 228 |
| `RoboRigo-Tracking-Full-State` | 114 | 222 |
| `RoboRigo-Tracking-No-State-Estimation` | 114 | 228 |

> `RoboRigo-Tracking` 的 114 维是 mjlab 训练契约，不是 `roborigo-deploy` 的 120 维学生策略契约。
> 部署策略的 120 维对应 isaaclab tracking 的槽位顺序（含 anchor pos 与 base lin vel 槽位）。
> 当前 IMU 安装姿态为单位四元数，`motion_anchor_ori_b` 仍由 torso link 姿态计算；
> 若安装旋转非单位，需要改为“IMU 四元数 × torso yaw”。

### 效果展示线（`baselines/` + `baselines.py`）

`src/roborigo_rl_mjlab/baselines.py` 登记当前 SOTA 检查点，供
`scripts/play.py --list-baselines` / `--baseline <key>` 与 Viser 的 Baselines 面板
直接播放。当前只登记 1 条：

| key | 任务 | iter | 模型副本 |
|---|---|---|---|
| `roborigo-amp-walk-sota` | `RoboRigo-AMP-Flat` | 18000 | `baselines/roborigo_amp_walk_sota/model_18000.pt` |

该检查点来自 2026-10-22 的 4096 环境、20000 轮 AMP 全向行走训练，按现行执行器
参数（腿 25 N·m、髋侧摆/偏航与躯干 10 N·m、踝 10 N·m）训练。候选取自
14000–19999 轮，按固定协议（128 环境 × 2500 步、确定性策略、关闭观测噪声）评测，
先比摔倒次数再比跟踪误差，选定 18000 轮：线速度误差 0.232 m/s、偏航误差
0.436 rad/s、32 万环境步 1 次摔倒。

基线只登记在当前执行器参数下训练的检查点，因此其跟踪误差与稳定性结论可直接
与当前仿真、实机对照。评测结论与选择规则详见 [`baselines/README.md`](baselines/README.md)。

`log_path` 指向本仓库 `logs/` 内产生该检查点的训练目录，
`scripts/sync_baselines.py` 可据此重新复制副本（源文件缺失时报 `[missing]` 并跳过）。

### AMP 参考数据与混合帧率

`assets/motions/roborigo/` 下同时保留三组数据，用途不同：

| 目录 | 内容 | 用途 |
|---|---|---|
| `amp_omni/` | 2026-10-16 的 14 段 RoboRigo 重定向数据 | 现有 `RoboRigo-AMP-Flat` SOTA 的回放与 A/B；帧率为源数据帧率（30/50/100 Hz），不再是新训练的数据源 |
| `amp_omni_20261023/` | 同一批 14 段经当前 RoboRigo 重定向管线（全身地面／自碰撞／手部支撑约束）重导出，保留源帧率 | `RoboRigo-AMP-Flat-Recovery` 的行走数据 |
| `amp_recovery_roborigo_20261023/` | 本轮 2575 帧 RoboRigo 跌倒自起序列切成的 8 段 fall→getup，50 Hz | `RoboRigo-AMP-Flat-Recovery` 的恢复数据 |
| `../edu3_legacy/amp_recovery/` | 6 段 Edu3 恢复数据，与 Edu3 仓库同名文件字节一致 | 仅归档，不参与训练 |

`AMPLoader` 现按每个 npz 自带的 `fps` 分别计算帧步长，允许 30/50/100 Hz 行走与
50 Hz 恢复数据混合；`amp_transition_dt` 固定为 0.02 s，按连续时间插值到策略步长。
`amp_motion_labels`／`amp_motion_weights` 与文件发现顺序一致，恢复任务为 14 段行走 +
8 段 getup。恢复 reset 额外按根高 < 0.30 m 过滤，避免从片段末尾的站立帧开始“恢复”。

旧 `amp_omni` 的行走数据存在帧率标注问题：源帧（50/60/100 Hz）被统一写成 `fps=30`，
而帧数未重采样；新训练应使用 `amp_omni_20261023`，旧目录仅为 SOTA 回放保留。

训练前先跑数据校验；缺少 `joint_names`／`body_names`、关节超限或 `joint_vel` 与
`gradient(joint_pos, 1/fps)` 不一致都会失败：

```bash
python scripts/validate_amp_motion.py \
  src/roborigo_rl_mjlab/assets/motions/roborigo/amp_omni_20261023 \
  src/roborigo_rl_mjlab/assets/motions/roborigo/amp_recovery_roborigo_20261023
python scripts/eval_amp_recovery.py \
  --checkpoint-file logs/rsl_rl/roborigo_amp_recovery/<run>/model_3000.pt \
  --mode recovery --num-envs 64 --max-steps 500
python scripts/eval_amp_recovery.py \
  --checkpoint-file logs/rsl_rl/roborigo_amp_recovery/<run>/model_3000.pt \
  --mode tracking --num-envs 64 --max-steps 500
```

### 不声明 `mjlab.tasks` 入口点

任务通过 `scripts/*.py` 里的显式导入注册，而不是 `pyproject.toml` 的
`[project.entry-points."mjlab.tasks"]`。原因：入口点会在 `import mjlab` 期间
（mjlab 自身 `__init__` 尚未完成时）反向导入本包的任务包，而任务包需要本包的
资产模块已经完成初始化 —— 这形成导入顺序耦合：进程首次导入的不是 `mjlab` 时，
入口点加载会失败，而 mjlab 对该异常只是**打印警告并继续**，结果是任务静默不注册。

### `rsl_rl_amp` 放在 `src/` 下

AMP 在上游 `rsl-rl-lib` 任何版本中都不存在，因此本仓库携带一份隔离实现
（`src/rsl_rl_amp/`，rsl_rl 2.3.1 血统，逐字保留，仅 AMP 任务使用；与
`rsl_rl` 5.0.1 是两个独立命名空间）。源仓库把它放在仓库根、依赖
`PYTHONPATH=.` 才能导入；本仓库按标准 src 布局放在 `src/` 下并纳入打包，
这样 `pip install -e .` 后直接 `python scripts/train.py` 即可。

### ONNX 导出

`velocity` / `tracking` / `amp_loco` 的 runner 保留了 ONNX 导出代码（速度与跟踪
任务导出的 `policy.onnx` 带部署元数据；跟踪任务的 ONNX 还会捆绑参考动作）。
本阶段不作为交付要求，但保留可用。

---

## 现状与计划

- [x] 迁移 RoboRigo 全部训练任务（velocity / tracking / getup / AMP）
- [x] 机器人资产本地副本（MJCF + mesh，取自 `roborigo-description` 权威资产）
- [x] 关节顺序导入期自检
- [x] 迁移后逐任务冒烟（6 个任务）
- [x] 效果展示线：1 个 SOTA 检查点（现行力矩下的 AMP 全向行走）+ 注册表 + `baselines/README.md` + `sync_baselines.py`
- [x] **恢复数据来源修复**：`amp_recovery` 的 6 段确认是 Edu3 数据拷贝，已归档到
      `assets/motions/edu3_legacy/amp_recovery/`；新增 8 段 RoboRigo 跌倒自起数据
      `amp_recovery_roborigo_20261023/`（50 Hz，2575 帧序列切分）
- [x] **AMPLoader 混合帧率**：按每个 npz 的 `fps` 计算帧步长；新增 14 段
      `amp_omni_20261023/`（当前重定向管线重导出，保留源帧率）与恢复 reset 根高过滤
- [ ] **统一 AMP 训练与评测**：`RoboRigo-AMP-Flat-Recovery` smoke test 通过后，
      以 4096 环境 × 20000 轮训练（每 500 轮保存），评测起身成功率与行走跟踪
- [ ] 机器人资产接入显式声明所依据的 `roborigo-description` 版本
- [ ] 迁移验收对拍：观测维度 / 奖励项 / 首轮指标与迁移来源一致（一次性验收，不做常态检查）
- [x] MJCF 接入 `imu` site 与 `imu_ang_vel` / `imu_lin_vel` / `imu_lin_acc`
- [x] 速度任务 actor 接入 `robot/imu_ang_vel`
- [x] `RoboRigo-Tracking-No-State-Estimation` 可用（MJCF 已包含 `robot/imu_ang_vel`）
- [ ] `RoboRigo-Tracking-Full-State` 新增变体冒烟
- [ ] 视需要升级到 mjlab 1.6.0（届时需合并 `src/roborigo_rl_mjlab/tasks/` 下的框架副本）

---

## 相关仓库

- [`roborigo-description`](../roborigo-description) — 机器人描述（**权威取值来源**）
- [`roborigo-retarget`](../roborigo-retarget) — 动作重定向流水线（本仓库不含）
- [`roborigo-rl-isaaclab`](../roborigo-rl-isaaclab) — 另一训练后端
- [`roborigo-deploy`](../roborigo-deploy) — 策略部署

---

## 许可证

Apache License 2.0。第三方组件见 [`../roborigo/THIRD_PARTY_NOTICES.md`](../roborigo/THIRD_PARTY_NOTICES.md)。
