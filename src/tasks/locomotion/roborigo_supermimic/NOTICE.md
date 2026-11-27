<!-- Copyright (c) 2026-2027 zh -->

# RoboRigo 人形双足任务来源

本任务在结构上移植本仓库 `go2_supermimic` 的 PROOF 高程图教师任务；奖励与观测契约沿用
[proof-loco@ae910b8](https://github.com/syw-robotics/proof-loco/tree/ae910b821d635f04226489df80bdd77d1d7b0b82)
的普通地形版本及本项目 `main@9c3a8ad` 的三项补充奖励。机器人资产来自
[roborigo-description](https://github.com/ZerothRobot/roborigo-description) 的 2026-11-07 版本
（21 铰链关节、22 刚体、9.547509587 kg、站高约 0.37 m）。

| 本项目位置 | 来源 | 适配内容 |
|---|---|---|
| `mdp/state_spec.py`、`mdp/reference_state.py` | 本仓库 Go2 任务 | 12 关节／4 足改为 21 关节／2 足，物理、记忆、上下文与模型切片全部由 J、F 推导 |
| `mdp/reference_task.py` | Go2 任务与 PROOF `mdp_cfg/observations_cfg.py` | 10 帧 72 维本体、当前 162 点高程、323 维 critic；高程计算、裁剪与 40% 回合遮蔽保持不变 |
| `mdp/reference_rewards.py` | Go2 任务与 PROOF `mdp_cfg/rewards_cfg.py` | 足端项按 2 足计算，髋偏差取双腿 thigh_roll/thigh_yaw，小腿接触由 calf 改为 knee 连杆 |
| `mdp/reference_kinematics.py` | 本仓库新实现 | 由 MJCF 树解析双腿六关节串联链，与 MuJoCo `site_xpos` 对拍误差小于 1e-7 m |
| `assets/robots/roborigo/` | roborigo-description 2026-11-07 | 运行时移除自带 `<motor>`，追加足端 site，并排除 12 对相邻连杆的自碰撞 |
| `rl/`、`agents/supermimic/` | 本仓库 Go2 任务 | 维度由任务 `AlgorithmSpec` 驱动，检查点 `model_id` 为 `supermimic_roborigo_biped_v1` |

训练为本项目 SuperMimic 适配，不代表作者 PPO 训练或论文性能已复现；足底为 CAD 网格碰撞，
与实机四点球接触不同。
