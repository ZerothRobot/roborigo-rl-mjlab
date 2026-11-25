# `rsl_rl_amp` — 来源、许可证与相对上游的改动

## 这是什么

`src/rsl_rl_amp/` 是一份隔离的 AMP（Adversarial Motion Prior）运行器实现，源自
**rsl_rl 2.3.1**（The RSL-RL / Isaac Lab / Legged Lab / TienKung-Lab 血统）。
上游 `rsl-rl-lib` 不含 AMP 算法，因此本仓库自带这一份实现，**仅 AMP 任务**
（`RoboRigo-AMP-Flat` / `RoboRigo-AMP-Flat-Recovery`）使用。

它与本仓库依赖的 `rsl_rl`（`rsl-rl-lib` 5.4.2）是两个独立命名空间：
本包导入名是 `rsl_rl_amp`，不导入 `rsl_rl`；上游也不导入 `rsl_rl_amp`。

## 许可证

BSD-3-Clause。版权头保留在每个源文件顶部；第三方依赖许可证原文在
`licenses/dependencies/`。

## 相对上游副本的改动

除下方删除的三个文件外，其余内容与上游副本逐字一致。

删除的文件及原因（都会让"在这个目录里手滑执行 `pip install -e .`"装出一个
与上游同名的发行版，从而污染环境）：

| 文件 | 原本声明 | 为什么不保留 |
|---|---|---|
| `setup.py` | `setup(name='rsl_rl')` | 与上游 `rsl_rl` 的导入名直接撞车 |
| `pyproject.toml` | `name = "rsl-rl-lib"`, `version = "2.3.1"` | 与上游 `rsl-rl-lib` 抢同一个发行版名 |
| `.gitignore` | 目录内忽略规则 | 冗余；仓库根的 `.gitignore` 已覆盖 `__pycache__/`、`*.py[cod]` 等 |

本包随本仓库的 `pyproject.toml` 一起安装（`[tool.setuptools.packages.find]`
的 `include` 含 `rsl_rl_amp*`），因此不需要自己的打包配置。
