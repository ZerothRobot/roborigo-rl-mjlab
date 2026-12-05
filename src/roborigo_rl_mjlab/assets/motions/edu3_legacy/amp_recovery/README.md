# Edu3 旧恢复数据（已归档，不参与训练）

本目录的 6 个 `fallAndGetUp_*.npz` 与
`/home/zero/Edu3/rl_mjlab/src/assets/motions/edu3/amp_recovery/` 中的同名文件字节一致，
是 **Edu3 机器人**的恢复动作，不是 Roborigo 重定向输出。

- 根节点高度约 0.50–0.51 m；Roborigo 站立根高约 0.36–0.39 m。
- 机体系为 Edu3 的 link 尺度；虽然 21 个关节名称与顺序和 Roborigo 相同，但直接用于
  Roborigo 训练会把错误尺度的根位姿与速度送入 AMP 判别器。
- 2026-10-23 起不再位于 `roborigo/amp_recovery`，`AMPLoader` 不会加载本目录。

Roborigo 的恢复训练数据见 `roborigo/amp_recovery_roborigo_20261023/`，由
`roborigo-retarget/tools/export_amp_motion.py` 从
`amp_fallAndGetUp1_subject1_from_g1_optimized_roborigo.csv` 导出。
