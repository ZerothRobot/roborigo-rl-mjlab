# mjlab 1.6.0 迁移设计

## 目标

将 `roborigo-rl-mjlab` 从 mjlab 1.2.0 迁移到 mjlab 1.6.0，确保依赖声明、锁文件、任务配置、机器人资产、训练入口及评测入口使用同一套兼容接口。保留现有任务行为与命令入口，不调整已配置奖励项与权重、观测、控制频率或训练算法。

## 基线核查（`77888b2`）

| 项目 | 当前状态 |
|---|---|
| Git 基线 | `77888b2`，工作区干净 |
| 项目依赖声明 | `pyproject.toml` 固定 mjlab 1.2.0、MuJoCo 3.5.0、MuJoCo-Warp 3.5.0、Warp 1.12.1 |
| 本地运行环境 | Python 3.12、mjlab 1.6.0、MuJoCo 3.11.0、MuJoCo-Warp 3.11.0、Warp 1.16.0、RSL-RL 5.4.2 |
| 依赖锁文件 | 当前不存在 `uv.lock` |
| 已知首个兼容错误 | 任务注册导入机器人资产时，mjlab 1.6.0 不再导出 `DelayedActuatorCfg` |

## 实施结果

- `pyproject.toml` 与 `uv.lock` 已固定 mjlab 1.6.0、MuJoCo 3.11.0、MuJoCo-Warp 3.11.0、Warp 1.16.0 和 RSL-RL 5.4.2。
- 机器人延迟执行器配置已迁移至 mjlab 1.6.0 的内建位置执行器参数，碰撞配置已补齐新版必需字段。
- 速度、AMP 与动作跟踪命令已适配 `env_ids`、`compute(dt, env_ids)` 接口。动作跟踪命令配置保留 mjlab 配置类型兼容，并由本仓库命令实现读取动作文件中的刚体名称映射。
- 未配置的 `energy_l2` 辅助函数已改用 mjlab 1.6.0 的 `qfrc_actuator` 关节空间数据，并通过 AMP 环境张量检查。
- 8 个 RoboRigo 注册任务均以 4096 个并行环境、`cuda:0` 完成构建、重置和两步仿真，观测与奖励均通过有限值检查。AMP 能耗奖励函数通过单独调用检查。
- 训练、动作跟踪训练、播放和 AMP 恢复评测入口均通过参数解析检查。未启动训练。
- 冒烟测试确认编译后的 MuJoCo timestep 与任务配置一致，均为 0.005 秒，integrator 为 `implicitfast`。

## 模块边界

| 模块 | 迁移职责 |
|---|---|
| `pyproject.toml`、`uv.lock`、`README.md` | 更新兼容版本约束、生成可复现锁文件并同步安装说明 |
| `assets/robots/roborigo/roborigo_constants.py` | 将执行器延迟配置映射到 mjlab 1.6.0 的执行器配置接口，保持原有物理步延迟和采样行为 |
| `tasks/velocity/`、`tasks/tracking/`、`tasks/getup/`、`tasks/amp_loco/` | 适配 1.6.0 的环境、管理器、场景、命令、事件与观测接口，保持任务定义不变 |
| `rsl_rl_amp/`、各任务 `rl/`、`scripts/` | 验证并适配 RSL-RL 5.4.2 及 mjlab 1.6.0 的向量环境、runner、检查点和导出接口 |
| `docs/mjlab-1.6.0-migration-design.md` | 记录迁移边界和验收标准 |

## 实施顺序

1. 更新项目依赖声明并生成 `uv.lock`，使用本地 Python 3.12 环境验证解析结果。
2. 迁移机器人执行器与碰撞配置，保持动作延迟的物理步换算、延迟保持概率、更新周期及关节参数。
3. 按导入和任务构建错误逐项迁移 mjlab API，覆盖四类任务及自定义 AMP runner。
4. 更新 README 中的版本、环境准备与依赖说明。
5. 执行依赖一致性检查、任务注册、环境重置和短步仿真，最后验证训练与评测 CLI。

## 验收标准

- `uv lock --check` 与 `uv pip check --python .venv/bin/python` 通过，锁文件与依赖声明一致。
- `scripts/list_envs.py --keyword RoboRigo` 成功列出 8 个本仓库任务。
- 8 个 RoboRigo 注册任务以 4096 个并行环境、CUDA GPU 完成构建、重置和两步仿真。
- 训练、动作跟踪训练、播放和 AMP 恢复评测入口通过参数解析检查。
- AMP `energy_l2` 奖励函数以 4096 环境的 GPU 张量调用并通过有限值检查。
- 不执行长时训练，不更改已存在的训练日志、检查点或动作数据。
