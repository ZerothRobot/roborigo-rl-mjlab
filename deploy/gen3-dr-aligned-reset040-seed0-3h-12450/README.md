# RoboRigo DR-aligned 12450 ONNX 部署包

- 选型：`0011 / iteration 12450`，averaged Actor；不是较新的 0012/13450。
- 12200–12700 窗口：地形 L1.9821、线/角速度跟踪 0.6682/0.9284、跌倒 13.94%、起身 99.785%。
- 默认部署模型：`policy.onnx`，固定 batch=1、`obs[1,296] + prev_action[1,21] -> action[1,21]`。
- 输入为 4 帧 × 74 维，从旧到新；`prev_action` 初始全零，之后喂上一拍 ODE 积分输出。
- 归一化、BF16 激活舍入、LayerNorm、ELU 和 ODE 已嵌入 ONNX；opset 17、IR 8。
- `policy_raw.onnx` 是固定 `[1,296]` 单输入 raw 备选，不是默认板端文件。
- 关节目标在 ONNX 外计算：`q_target = defaultQ + actionScale * action - encoderBias`，参数见 `deployment.json`。
- `gen3-dr-aligned-12450-golden.bin` 是板端 `posture_selftest` 的 8 组自检样本。
- `source_checkpoint.npz`、`source_checkpoint.json`、`training_config.json` 保留训练来源。
- `web_manifest.json`、`web_weights.bin`、`golden.json` 和 `export_onnx_v2.py` 用于复现导出。

## 数值验证

8 组 ONNX Runtime 验证：raw vs JS `4.76837158e-07`，raw vs JAX `4.76837158e-07`，ODE vs JS `4.76837158e-07`；全部通过。

## 板端文件映射

- 将 `policy.onnx` 安装为 `tasks/posture/roborigo-gen3-dr-aligned-12450-ode.onnx`。
- 将 `gen3-dr-aligned-12450-golden.bin` 安装为 `tasks/posture/gen3-dr-aligned-12450-golden.bin`。
- `posture.conf` 已指向上述两个名称；默认零速度指令。

注意：当前只完成数值验证，未做本模型的动态步态或实机验收。`posture.conf` 保留倒地起身实验用的 `attitude_limit_deg=180`；正常行走不要沿用 180，应恢复合适的安全姿态边界。
