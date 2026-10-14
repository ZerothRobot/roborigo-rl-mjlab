# origo-rl-mjlab

**Origo 强化学习训练后端 A** —— 基于 [mjlab](https://github.com/mujocolab/mjlab) + MuJoCo-Warp。

本仓库定义 Origo 的训练任务（速度跟踪、动作跟踪）、奖励函数与环境配置，
并**依赖** mjlab 框架，框架代码通过依赖获取。

---

## 职责

| 做什么 | 边界（归属仓库） |
|---|---|
| 定义 Origo 的速度跟踪 / 动作跟踪任务 | mjlab 框架代码 → 上游 mjlab |
| 定义奖励、观测、终止条件、课程学习 | 机器人模型定义 → `origo-description` |
| 定义机器人资产接入与环境配置 | 动作重定向 → `origo-retarget` |
| 训练、评估、导出策略 | 实机部署 → `origo-deploy` |

---

## 依赖

```toml
[project]
dependencies = [
    "mjlab>=1.6,<2",
    "origo-description",
]

[tool.uv.sources]
origo-description = { path = "../origo-description", editable = true }
```

| 依赖 | 角色 |
|---|---|
| [mjlab](https://github.com/mujocolab/mjlab) | 中立 RL 框架（Apache-2.0，独立研究社区维护） |
| [MuJoCo-Warp](https://github.com/google-deepmind/mujoco_warp) | GPU 加速物理后端 |
| [RSL-RL](https://github.com/leggedrobotics/rsl_rl) | PPO 实现（学术机构维护） |
| [`origo-description`](../origo-description) | 关节定义、MJCF、执行器参数 |

**依赖链全部由中立框架与项目代码组成。**

---

## 目录结构

```
origo-rl-mjlab/
├── README.md
├── pyproject.toml
├── src/
│   ├── assets/
│   │   ├── robots/origo/        # Origo 机器人接入（软链或引用 description）
│   │   └── motions/origo/       # 参考动作（来自 origo-retarget）
│   └── tasks/
│       ├── velocity/config/origo/    # 速度跟踪任务配置
│       └── tracking/config/origo/    # 动作跟踪任务配置
└── scripts/
    ├── train.py
    └── play.py
```

---

## 使用

```bash
make init
make sync

# 训练速度跟踪
uv run train Origo-Flat --env.scene.num-envs 4096

# 可视化
uv run play Origo-Flat
```

---

## 关键设计

### 只写自己的代码

本仓库只包含：
- 任务定义（env config）
- 奖励 / 观测 / 终止 / 课程
- 机器人接入配置

**框架本身通过依赖获取。** 一旦把 mjlab 的代码复制进本仓库，
就永久承担它每次版本升级的合并成本。

### 关节顺序的权威来源

策略输出的动作维度顺序**必须**来自 `origo-description` 的 `JOINT_NAMES`：

```python
from origo_description import JOINT_NAMES, get_action_scale, get_joint_limits
```

关节顺序与限位统一从该包读取。

---

## 现状与计划

- [ ] 完善 Origo 任务配置到 `config/origo/`
- [ ] 清理仓库中的框架副本，改为直接依赖上游
- [ ] 对齐奖励项语义，重新标定超参
- [ ] 机器人资产接入改为引用 `origo-description`（保持单一副本）

---

## 相关仓库

- [`origo-description`](../origo-description) — 机器人描述（**上游依赖**）
- [`origo-retarget`](../origo-retarget) — 参考动作来源
- [`origo-rl-isaaclab`](../origo-rl-isaaclab) — 另一训练后端
- [`origo-deploy`](../origo-deploy) — 策略部署

---

## 许可证

Apache License 2.0。第三方组件见 [`../origo/THIRD_PARTY_NOTICES.md`](../origo/THIRD_PARTY_NOTICES.md)。
