# RoboRigo RL JAX Viewer — Rough

本目录对应 `jax-rough` 分支，是浏览器交互评测器：MuJoCo 3.16 WASM、5 ms × 4 substeps、50 Hz 策略控制、288 维 Actor（4 × 72）、BF16 MLP、ODE action integration 和观测归一化。物理与策略均在浏览器内运行，无 Python 后端。

训练分支中的 220 维地形特权只进入世界模型/Critic；浏览器 Actor 仍只接收 288 维本体感知历史，不读取地形特权向量。

## 当前内置策略

页面保留两份历史 averaged policy，可在右侧 **Checkpoint** 下拉框切换：

- 默认：`0259.npz`，**91200 iterations**，位于 `public/policy/latest.*`；
- 历史对照：`roborigo-0020.npz`，**8550 iterations**，位于 `public/policy/8550/`。

它们都不是 `backups/terrain-scratch-82250/` 中的 82250 地形模型。当前地形演示和历史报告不能自动算作 82250 的评测结果。切换 checkpoint 会按当前场景重新复位，避免混入动作历史。

## 启动与测试

```powershell
cd roborigo-rl-mjlab/viewer
npm ci
npm run dev
```

打开终端显示的地址，默认配置为 <http://127.0.0.1:32643>。

```powershell
npm test
npm run test:browser
npm run build
```

浏览器测试要求本机有 Chrome／Edge，也可用 `CHROME_PATH` 指定浏览器。测试报告与截图写入 `viewer/.tmp/`；`viewer/reports/` 中 12550 的报告属于历史模型，不能当作当前 91200、8550 或 82250 模型的结果。

## 交互

- **Checkpoint**：切换 91200／8550，默认 91200。
- **W/S、A/D、Q/E**：前后、横移和偏航；方向键也可控制平移。
- 输入优先级为 **键盘 > 已连接手柄 > 虚拟摇杆**；左摇杆控制 XY，右摇杆 X 控制偏航。
- 右侧滑块是各轴速度限幅，最终范围为 `vx [-0.8,0.8] m/s`、`vy [-0.6,0.6] m/s`、`wz [-0.8,0.8] rad/s`。
- `Space` 暂停／继续，`R` 当前模式复位；切到后台自动暂停，失焦清空按键。
- “步态起点”从 gait 参考帧开始，“倒地复位”从 recovery 非站立帧开始。
- 地形场景用于交互诊断，不等同于固定等级、固定命令和无观测噪声的批量逐地形评测。
- 拖拽机器人施加受约束的根速度冲量，不直接修改 `qpos` 搬运机器人；它与“随机推力”是两个独立入口。

## 关节电机与限值

- 电机面板显示 21 关节角度、目标角、实际转速、实际扭矩、未裁剪 PD 需求、机械功率、峰值和超限状态。
- 每个 **5 ms 物理子步（200 Hz）**均记录，避免漏掉 50 Hz 控制周期内的瞬时冲击。
- 实际扭矩取 MuJoCo `qfrc_actuator`，PD 需求为 `kp * (target - q) - kd * qd`。
- 输出轴 100 rpm 前保持峰值力矩，之后线性下降；腿部模组 170 rpm、手臂/腰部模组 210 rpm 到达当前保守空载端点。120 rpm 是软转速参考，踝关节另有 `12 rad/s` 参考；不直接裁剪 `qvel`。
- 该曲线不是完整实机辨识电机图；实际执行器扭矩和未裁剪 PD 需求应分别解读。
- 调试接口：`window.__ROBORIGO__.actuatorTelemetry()`；`window.__ROBORIGO__.reset('fallen', 0)` 可选择第 1 个倒地起点，索引为 `0…7`。

## 导出并评测 82250 地形模型

在仓库根目录执行：

```powershell
.venv\Scripts\python.exe tools\export_web_policy.py `
  backups\terrain-scratch-82250\checkpoints\actor-82250.npz `
  --metadata backups\terrain-scratch-82250\checkpoints\0319.json `
  --out viewer\public\policy
```

默认导出 `avg`；传 `--which live` 可导出 live Actor。`viewer/src/main.js` 和 `src/simulator.js` 加载 `public/policy/latest.json`。替换文件后需重新构建 `docs/`，静态试玩版才会同步更新。

备份目录也包含已经导出的 `exports/origo-rl-jax-scratch-82250.json` 和 `.bin`，可用于核对导出产物，但浏览器默认加载路径仍是 `public/policy/latest.*`。

## 重新生成原生场景

```powershell
.venv\Scripts\python.exe tools\build_roborigo_asset.py `
  --source C:\path\to\roborigo-description\assets\roborigo\mjcf\roborigo.xml `
  --out viewer\public\robot
.venv\Scripts\python.exe viewer\scripts\build_scene.py
```

## 代码入口

| 文件 | 职责 |
| --- | --- |
| `src/main.js` | UI、调度、checkpoint 与场景切换 |
| `src/controls.js` / `src/gamepad.js` | 键盘、摇杆、手柄与速度限幅 |
| `src/robot-drag.js` | 拖拽箭头与根速度冲量 |
| `src/simulator.js` | MuJoCo VFS、物理循环、reset／push、200 Hz 电机采样 |
| `src/actuator-monitor.js` / `src/motor-panel.js` | 电机统计与面板 |
| `src/observation.js` | 72 维单帧与 4 帧历史 |
| `src/policy.js` | BF16 MLP 与 ODE Actor |
| `src/scene.js` | 原生 STL、材质、碰撞线框与相机 |
| `../tools/export_web_policy.py` | NPZ 策略导出和 JAX 数值对照 |

## 数值与适用范围

- 每份内置策略附 `golden.json`，用于 JavaScript 与 JAX 的 raw/integrated action 数值对照；具体结果以当前文件和测试输出为准。
- 单帧 72 维与训练源码一致，4 帧组成 288 维；Actor 输入保持 21 维动作输出。
- 页面使用名义参数、无观测噪声、无训练域随机化，也不是 Warp 批量训练器。
- WASM 与 GPU Warp 的接触求解和浮点结果不会逐位相同；交互评测应与 `roborigo_rl_jax.evaluate` 的批量统计配合使用。
- 浏览器中的地形交互结果不能替代实机安全检查，也不能把训练课程等级直接解释为地形通过率。
