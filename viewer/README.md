# RoboRigo RL JAX Viewer — 12450 baseline

浏览器地形仿真评测器，使用 MuJoCo 3.16 WASM、5 ms × 4 substeps、50 Hz 控制、296 维 Actor、BF16 MLP、ODE action integration 和观测归一化。物理与策略在浏览器内运行。

训练器的世界模型和 Critic 使用 220 维地形几何，浏览器 Actor 使用 74 维单帧本体感知与步态相位、4 帧历史，共 296 维输入。

## 策略文件

只保留一份 averaged policy：

| Run | Checkpoint | Iteration | 路径 |
|---|---|---:|---|
| `gen3-dr-aligned-reset040-seed0-3h` | `0011.npz` | 12450 | `public/policy/latest.*` |

`latest.json`、`latest.bin` 和 `golden.json` 与完整部署包 `deploy/gen3-dr-aligned-reset040-seed0-3h-12450/` 中的 Web 产物一致。旧 8550、91200、18300 和 82250 策略不在本分支中。

## 启动与测试

```powershell
cd roborigo-rl-mjlab/viewer
npm ci
npm run dev
```

默认地址为 <http://127.0.0.1:32643>。

```powershell
npm test
npm run test:browser
npm run build
```

浏览器测试使用 Chrome 或 Edge，`CHROME_PATH` 可指定浏览器路径。测试输出位于 `viewer/.tmp/`，评测报告位于 `viewer/reports/`。

## 交互

- **W/S、A/D、Q/E**：前后、横移和偏航；方向键控制平移。
- 输入优先级为键盘、已连接手柄、虚拟摇杆。左摇杆控制 XY，右摇杆 X 控制偏航。
- 速度限幅为 `vx [-0.8,0.8] m/s`、`vy [-0.6,0.6] m/s`、`wz [-0.8,0.8] rad/s`。
- `Space` 控制暂停和继续，`R` 复位场景；后台标签页暂停，失焦清空按键。
- “步态起点”和“倒地复位”选择不同的初始状态。
- 地形场景提供交互式地形评测。
- 拖拽施加根速度冲量，随机推力使用独立入口。

## 电机遥测

- 面板显示 21 个关节的角度、目标角、实际转速、实际扭矩、未裁剪 PD 需求、机械功率、峰值和限值状态。
- 采样间隔为 5 ms，频率为 200 Hz。
- 实际扭矩取自 MuJoCo `qfrc_actuator`，PD 需求为 `kp * (target - q) - kd * qd`。
- 输出轴 100 rpm 前采用峰值力矩，随后线性下降；腿部空载端点为 170 rpm，手臂/腰部为 210 rpm。
- 120 rpm 为软转速参考，踝关节参考为 `12 rad/s`。
- 调试接口：`window.__ROBORIGO__.actuatorTelemetry()` 和 `window.__ROBORIGO__.reset('fallen', 0)`。

## 12450 导出与部署

完整部署包包含源 averaged Actor、实际训练配置、ONNX/raw ONNX、Web 权重、golden、导出脚本、板端配置和校验记录。`export_onnx_v2.py` 用于 ONNX 导出复现；Web 页面直接读取已验证的 `public/policy/latest.*`。

ONNX 数值验证通过不代表动态步态或实机验收通过。部署包中的 `posture.conf` 使用倒地起身实验的 180 度姿态限制，正常行走不应直接沿用。

静态试玩版通过以下命令构建：

```powershell
npm run build -- --outDir ../docs
```

## 场景构建

```powershell
.venv\Scripts\python.exe tools\build_roborigo_asset.py `
  --source C:\path\to\roborigo-description\assets\roborigo\mjcf\roborigo.xml `
  --out viewer\public\robot
.venv\Scripts\python.exe viewer\scripts\build_scene.py
```

## 代码入口

| 文件 | 职责 |
| --- | --- |
| `src/main.js` | UI、调度与场景 |
| `src/controls.js` / `src/gamepad.js` | 键盘、摇杆、手柄与速度限幅 |
| `src/robot-drag.js` | 拖拽与根速度冲量 |
| `src/simulator.js` | MuJoCo VFS、物理循环、reset、push、电机采样 |
| `src/actuator-monitor.js` / `src/motor-panel.js` | 电机统计与面板 |
| `src/observation.js` | 74 维单帧与 4 帧历史 |
| `src/policy.js` | BF16 MLP 与 ODE Actor |
| `src/scene.js` | STL、材质、碰撞线框与相机 |
| `../tools/export_web_policy.py` | 通用 Web 策略导出和 JAX 数值对照 |
| `../deploy/gen3-dr-aligned-reset040-seed0-3h-12450/export_onnx_v2.py` | 12450 ONNX 导出与验证 |

每份策略附 `golden.json`，用于 JavaScript 与 JAX 的 raw/integrated action 数值对照。浏览器版本使用名义机器人参数；WASM 与 GPU Warp 的数值结果以各自运行环境为准。
