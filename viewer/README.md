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
npm test            # 策略数值、观测契约、网格哈希
npm run test:browser # 真实 Chrome + WASM 物理／渲染验收
npm run build       # 生产构建到 viewer/dist
```

浏览器测试要求本机有 Chrome／Edge，也可用 `CHROME_PATH` 指定浏览器。报告与截图写入 `viewer/.tmp/browser-smoke.json` 和 `viewer-smoke.png`。

## 交互

- 右侧 Checkpoint 下拉框可切换 12550／8550 两份策略；默认 12550。
- `W / S`：前后速度；`A / D`：左右速度；`Q / E`：偏航速度。
- `Space`：暂停／继续；`R`：当前模式重新复位。
- 速度范围：`vx [-0.5, 0.8]`、`vy [-0.3, 0.3]`、`wz [-0.5, 0.5]`。
- “步态起点”从 14 个 gait 参考帧随机开始；“倒地复位”从 8 个 recovery 非站立帧随机开始。
- “施加推力”按训练方式覆盖根的世界 XY 速度为 `[-1, 1] m/s` 随机值。
- 摇杆拖动设定 XY 速度，双击摇杆清零 XY。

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
| `src/main.js` | UI、键盘／摇杆、实时调度、模式切换 |
| `src/simulator.js` | MuJoCo VFS、物理循环、执行器公式、reset／push |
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
