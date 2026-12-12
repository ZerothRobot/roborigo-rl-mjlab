# RoboRigo RL JAX Viewer — Rough

浏览器地形仿真评测器，使用 MuJoCo 3.16 WASM、5 ms × 4 substeps、50 Hz 控制、288 维 Actor、BF16 MLP、ODE action integration 和观测归一化。物理与策略在浏览器内运行。

训练器的世界模型和 Critic 使用 220 维地形几何，浏览器 Actor 使用 288 维本体感知历史。

## 策略文件

右侧 **Checkpoint** 提供两份 averaged policy：

| Checkpoint | Iteration | 路径 |
|---|---:|---|
| `0259.npz` | 91200 | `public/policy/latest.*` |
| `roborigo-0020.npz` | 8550 | `public/policy/8550/` |

`backups/terrain-scratch-82250/` 提供 iteration `82250` 的策略和导出文件。Checkpoint 切换按所选场景复位。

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

## 导出 iteration 82250

在仓库根目录执行：

```powershell
.venv\Scripts\python.exe tools\export_web_policy.py `
  backups\terrain-scratch-82250\checkpoints\actor-82250.npz `
  --metadata backups\terrain-scratch-82250\checkpoints\0319.json `
  --out viewer\public\policy
```

`--which avg` 对应 averaged Actor，`--which live` 对应 live Actor。浏览器加载路径为 `public/policy/latest.json`。备份目录的 `exports/` 包含浏览器 manifest 和 BF16 权重。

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
| `src/main.js` | UI、调度、checkpoint 与场景 |
| `src/controls.js` / `src/gamepad.js` | 键盘、摇杆、手柄与速度限幅 |
| `src/robot-drag.js` | 拖拽与根速度冲量 |
| `src/simulator.js` | MuJoCo VFS、物理循环、reset、push、电机采样 |
| `src/actuator-monitor.js` / `src/motor-panel.js` | 电机统计与面板 |
| `src/observation.js` | 72 维单帧与 4 帧历史 |
| `src/policy.js` | BF16 MLP 与 ODE Actor |
| `src/scene.js` | STL、材质、碰撞线框与相机 |
| `../tools/export_web_policy.py` | 策略导出和 JAX 数值对照 |

每份策略附 `golden.json`，用于 JavaScript 与 JAX 的 raw/integrated action 数值对照。浏览器版本使用名义机器人参数；WASM 与 GPU Warp 的数值结果以各自运行环境为准。
