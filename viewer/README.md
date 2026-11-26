# RoboRigo InstantAMP Viewer

类似 `roborigo-web` 的纯浏览器仿真评测窗口，但只保留 RoboRigo InstantAMP 相关链路：

- **MuJoCo 3.16 WASM**：真实物理，5 ms × 4 substeps，50 Hz 策略控制。
- **原生 RoboRigo**：22 个视觉网格、22 个碰撞网格、22 份逐字节复制的权威 STL。
- **InstantAMP Actor**：288 维输入（4 × 72）、BF16 MLP、ODE action integration、观测归一化。
- **Three.js**：原始外观与材质；可叠加原生 collision mesh 线框。
- **无后端**：策略推理和物理均在浏览器内运行。

页面同时保留两份 averaged policy，可在右侧 **Checkpoint** 下拉框切换：

- 默认：`0030.npz`，**12550 iterations（最新）**，位于 `public/policy/latest.*`。
- 对照：`0020.npz`，**8550 iterations**，位于 `public/policy/8550/`。

切换会按当前场景模式重新复位，避免两份策略之间混入动作历史。

## 启动

```powershell
cd C:\Users\admin\Documents\ZerothRobot\roborigo-instantamp\viewer
npm install
npm run dev
```

打开 <http://127.0.0.1:32643>。

```powershell
npm test            # 14 项：策略、观测、网格、控制、拖拽及电机限值契约
npm run test:browser # 真实 Chrome：交互回归 + 8 个倒地起点各 8 秒电机评测
npm run build       # 生产构建到 viewer/dist
```

浏览器测试要求本机有 Chrome／Edge，也可用 `CHROME_PATH` 指定浏览器。报告与截图写入 `viewer/.tmp/browser-smoke.json` 和 `viewer-smoke.png`；12550 策略的 8 组倒地逐关节电机报告写入 `viewer/reports/actuator-fallen-12550.json`，电机面板截图写入 `.tmp/actuator-panel.png`。

## 关节电机与限值

- 右侧“关节电机”面板显示 21 个关节的角度、目标角、实际转速／rpm、实际扭矩、未裁剪 PD 需求扭矩、机械功率、峰值和超限状态；“峰值清零”可重新统计当前工况。
- 每个 **5 ms 物理子步（200 Hz）**都记录，避免漏掉 50 Hz 控制周期内的瞬时冲击。实际扭矩取 MuJoCo `qfrc_actuator` 的关节广义力，需求扭矩为 `kp * (target - q) - kd * qd`；浏览器回归同时验证 `qfrc_actuator` 与 `actuator_force` 的一致性。
- 扭矩阈值来自 `env.EFFORT`／MJCF `actuatorfrcrange`；转速阈值来自权威 `roborigo.urdf`：踝关节 `12 rad/s`，其余关节 `24 rad/s`。
- 当前训练没有实测 torque-speed 曲线，也没有主动关节限速；超速标记是监测结果，不代表物理中已经施加了限速。实际扭矩受执行器裁剪，PD 需求可能仍超过限值，两种状态分别显示。
- 调试接口：`window.__ROBORIGO__.actuatorTelemetry()` 返回完整快照；`window.__ROBORIGO__.reset('fallen', 0)` 可确定性选择第 1 个倒地起点，索引范围为 `0…7`。
- 自动评测对 8 个起点分别保存初始 keyframe，再清零峰值并运行 400 个策略周期（8 秒、1600 个物理子步）；报告保留每个关节的峰值、峰值时刻和超限子步数。
- 本次 12550 实测的 8 组均恢复 upright。实际扭矩超限为 `0` 个子步，峰值 `25 N·m` 已触及执行器上限；PD 需求在 `8/8` 组超限，绝对峰值 `210.82 N·m`，最高相对限值 `8.81×`。
- 转速在 `7/8` 组超限，累计任意关节超速 `0.235 s`（8 组求和）。最大绝对转速为右臂 yaw `26.80 rad/s / 24`；最坏相对值为 `fallAndGetUp_origo_06` 右踝 pitch `20.83 rad/s / 12`，超限 `73.57%`。这些是模型限值监测结果，不等同于实机安全认证。

## 交互

- 右侧 Checkpoint 下拉框可切换 12550／8550 两份策略；默认 12550。
- **拖拽机器人**：Raycast 命中本体后拖出方向箭头，松手把拖拽向量（最长 `1.15 m`）乘以 `4.8` 并累加到根的世界系线速度 `qvel[0..2]`。这与参考 `roborigo-web` 一致，是施加冲量，不是修改 `qpos` 搬运机器人。
- `W / S`：前后；`A / D`：左右横移；`Q / E`：左右偏航；方向键也可控制平移。移动键是持续按下生效、松开归零，暂停时按键会自动继续仿真，窗口失焦会清空按键。
- 输入优先级为 **键盘 > 已连接手柄 > 虚拟摇杆**。左摇杆控制 XY，右摇杆 X 控制偏航；虚拟摇杆有 12% 中心死区，释放／取消自动回中。
- 手柄首次使用需在页面加载后按任意键激活；左摇杆移动，右摇杆转身，支持 standard／DirectInput 轴位、断连宽限和后台轮询。
- 右侧三个滑块是各轴**速度限幅**，不是直接速度设定。键盘使用满幅，摇杆按位移线性输出。
- `Space`：暂停／继续；`R`：当前模式重新复位。切到后台会自动暂停，回到页面只恢复此前正在运行的仿真。
- 最终指令范围始终为 `vx [-0.5, 0.8]`、`vy [-0.3, 0.3]`、`wz [-0.5, 0.5]`。
- “步态起点”从 14 个 gait 参考帧随机开始；“倒地复位”从 8 个 recovery 非站立帧随机开始。
- “随机推力”按训练方式覆盖根的世界 XY 速度为 `[-1, 1] m/s` 随机值；与上述拖拽冲量是两个独立评测入口。

## 替换 checkpoint

InstantAMP checkpoint 不需要 ONNX。导出器生成 float32 tensor binary、manifest 和数值 golden：

在仓库根目录运行：

```powershell
.venv\Scripts\python.exe tools\export_web_policy.py `
  .tmp\roborigo-0030.npz `
  --metadata .tmp\roborigo-0030.json `
  --out viewer\public\policy
```

默认导出 `avg`；传 `--which live` 可导出 live actor。`viewer/src/main.js` 加载 `public/policy/latest.json`。

## 重新生成原生场景

```powershell
.venv\Scripts\python.exe tools\build_roborigo_asset.py `
  --source C:\Users\admin\Documents\ZerothRobot\roborigo-description\assets\roborigo\mjcf\roborigo.xml `
  --out viewer\public\robot
.venv\Scripts\python.exe viewer\scripts\build_scene.py
```

构建会重新检查质量、惯量、质心、惯量四元数、关节轴、限位和关节位置，要求最大误差为零。

## 代码入口

| 文件 | 职责 |
| --- | --- |
| `src/main.js` | UI 集成、实时调度、模式切换、暂停与可见性生命周期 |
| `src/controls.js` | 持续键盘、双摇杆、输入源优先级、速度限幅和手柄轮询 |
| `src/gamepad.js` | 手柄选择、轴位推断、死区和设备名称 |
| `src/robot-drag.js` | 机器人 Raycast、拖拽箭头与根世界系速度冲量 |
| `src/simulator.js` | MuJoCo VFS、物理循环、执行器公式、reset／push、200 Hz 电机采样 |
| `src/actuator-monitor.js` | 21 关节实际／需求扭矩、转速、功率、峰值和超限统计 |
| `src/motor-panel.js` | 关节电机明细、21 行状态表和超限 UI |
| `src/observation.js` | 72 维单帧、4 帧历史、坐标变换、追踪指标 |
| `src/policy.js` | 无依赖 BF16 MLP 和 ODE Actor |
| `src/scene.js` | 原生 STL、材质、碰撞线框、相机与灯光 |
| `src/telemetry.js` | 最近 10 秒速度追踪曲线 |
| `scripts/build_scene.py` | MJCF 执行器／地面集成与初始状态导出 |
| `../tools/export_web_policy.py` | NPZ 策略导出和 JAX 对照 |

## 数值与适用范围

- 12550／8550 策略导出时，8 组随机输入的 JavaScript 等价实现与 JAX 的 raw／ODE action 最大绝对误差分别约 `4.77e-7`／`2.38e-7`；Node 测试再次验证两份实际 JS。
- 单帧 72 维与当前训练源码一致：陀螺仪 3、投影重力 3、根系速度指令 3、`q-defaultQ` 21、`qd` 21、上一动作 21；4 帧组成 288 维。
- 页面使用**名义参数、无观测噪声、无域随机化**；它不是一个 4096 环境的 Warp 批量训练器。
- WASM 与 GPU Warp 的接触求解和浮点结果不会逐位相同；交互评测应与 `instantamp.evaluate` 的批量统计配合使用。
