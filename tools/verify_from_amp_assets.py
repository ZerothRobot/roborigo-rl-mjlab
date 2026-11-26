#!/usr/bin/env python
"""校验 tools/convert_from_amp_assets.py 产出的 data/roborigo_v2 能否被 RoboRigo RL JAX 直接读取。

四段校验，逐层加严：
  A 字段级：键名/键序、dtype、shape、NaN、fps==50、四元数模长；
  B 与源逐帧对账：50 Hz 是恒等转换，必须逐值相同（root_pos / dof_pos / 重排后的四元数容差 0）；
  C 四元数顺序的物理旁证：用项目自己的 rot.quat_to_mat，把 root_quat 分别当 xyzw（正确）与当 wxyz（误读）
    各解一次，统计 env.is_up 的比例与 R_zz。步态片段应几乎全程直立，倒地片段应首帧非直立、末帧直立；
    误读时这两个物理量会崩掉。旧 data/roborigo 作对照组；
  D 真加载：直接调用 amp.Demos / getup_amp.GetupDemos / resets.load(walk/floor) /
    sim.Sim(physics=False)，与训练时的代码路径一致（CPU、不启动训练）。

用法：
  python tools/verify_from_amp_assets.py                # 全量
  python tools/verify_from_amp_assets.py --limit 5      # 抽样
  python tools/verify_from_amp_assets.py --skip-loader  # 只做 A/B/C
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import jax
import jax.numpy as jnp
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from roborigo_rl_jax import amp, env, sim as jsim  # noqa: E402
from roborigo_rl_jax.getup_amp import GetupDemos  # noqa: E402
from roborigo_rl_jax.rot import quat_to_mat  # noqa: E402

FIELDS = ("fps", "root_pos", "root_quat", "root_lin_vel", "root_ang_vel", "dof_pos", "dof_vel")
POOLS = ("gait", "recovery")
SHAPES = {"root_pos": 3, "root_quat": 4, "root_lin_vel": 3, "root_ang_vel": 3, "dof_pos": env.J, "dof_vel": env.J}


def rot_mats(q: np.ndarray, order: str) -> np.ndarray:
    """root_quat (T, 4) -> 旋转矩阵 (T, 3, 3)。order="xyzw" 是项目的正确读法（文件存 x,y,z,w，quat_to_mat 要 w,x,y,z）；
    order="wxyz" 是"把文件里的四个数直接当 w,x,y,z 用"的误读，仅作对照。"""
    q = np.asarray(q, np.float64)
    w, x, y, z = (q[:, 3], q[:, 0], q[:, 1], q[:, 2]) if order == "xyzw" else (q[:, 0], q[:, 1], q[:, 2], q[:, 3])
    return np.asarray(quat_to_mat(jnp.stack([w, x, y, z], -1)))


def pool_files(root: Path, pool: str, limit: int):
    files = sorted((root / pool).glob("*.npz"))
    return files[:limit] if limit else files


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    repo = Path(__file__).resolve().parents[1]
    ap.add_argument("--root", type=Path, default=repo / "data" / "roborigo_v2")
    ap.add_argument("--src", type=Path, default=repo.parent / "roborigo-retarget" / "amp_assets")
    ap.add_argument("--existing", type=Path, default=repo / "data" / "roborigo", help="旧 22 段，四元数顺序的对照组")
    ap.add_argument("--limit", type=int, default=0, help="每个池塘只查前 N 个（0 = 全量）")
    ap.add_argument("--skip-loader", action="store_true")
    ap.add_argument("--loader-sample", type=int, default=0,
                    help="D 段只抽样 N 段（0 = 全量）。全量实测约 8 分钟：621 段 = 621 个不同帧数，"
                         "amp.Demos 每段触发一次 JAX 编译/派发（约 0.7 s/段）")
    a = ap.parse_args()

    fails: list[str] = []
    frames_total = 0
    pool_frames = {}

    # ---------------------------------------------------------------- A
    print("== A 字段级契约 ==")
    for pool in POOLS:
        files = pool_files(a.root, pool, a.limit)
        bad = {k: 0 for k in ("键序", "形状", "dtype", "NaN", "fps", "四元数模长")}
        frames = 0
        for f in files:
            with np.load(f, allow_pickle=False) as d:
                bad["键序"] += tuple(d.files) != FIELDS
                bad["fps"] += not (float(d["fps"]) == 50.0 and d["fps"].shape == ())
                T = len(d["root_pos"])
                frames += T
                bad["形状"] += any(d[k].shape != (T, n) for k, n in SHAPES.items())
                bad["dtype"] += any(d[k].dtype != np.float32 for k in FIELDS[1:])
                bad["NaN"] += any(not np.isfinite(d[k]).all() for k in FIELDS[1:])
                bad["四元数模长"] += bool(np.abs(np.linalg.norm(np.asarray(d["root_quat"], np.float64), axis=-1) - 1).max() > 1e-4)
        frames_total += frames
        pool_frames[pool] = frames
        print(f"  {pool:9s} 片段 {len(files):4d} 帧 {frames:7d} | " + "  ".join(f"{k}异常 {v}" for k, v in bad.items()))
        fails += [f"A {pool} {k}: {v} 个文件不过" for k, v in bad.items() if v]

    # ---------------------------------------------------------------- B
    print("== B 与源逐帧对账（50 Hz → 恒等转换）==")
    for pool in POOLS:
        dp = dq = dj = 0.0
        dshift = 0.0
        n = 0
        for f in pool_files(a.root, pool, a.limit):
            src = a.src / pool / f.name
            with np.load(src, allow_pickle=False) as S, np.load(f, allow_pickle=False) as D:
                if len(S["joint_pos"]) != len(D["root_pos"]):
                    fails.append(f"B {f.name}: 帧数 {len(S['joint_pos'])} -> {len(D['root_pos'])}")
                    continue
                names = [str(x).removesuffix("_joint") for x in S["joint_names"]]
                root = [str(x) for x in S["body_names"]].index("base_link")
                order = [names.index(x) for x in env.DOF]
                q = np.asarray(S["body_quat_w"][:, root], np.float64)
                q = q / np.linalg.norm(q, axis=-1, keepdims=True)
                dp = max(dp, float(np.abs(S["body_pos_w"][:, root] - D["root_pos"]).max()))
                dq = max(dq, float(np.abs(np.concatenate([q[:, 1:], q[:, :1]], -1) - D["root_quat"]).max()))
                dj = max(dj, float(np.abs(S["joint_pos"][:, order] - D["dof_pos"]).max()))
                other = [names.index(x) for x in (env.DOF[1:] + env.DOF[:1])]  # 关节顺序循环移位一位的对照
                dshift = max(dshift, float(np.abs(S["joint_pos"][:, other] - D["dof_pos"]).max()))
                n += 1
        print(f"  {pool:9s} {n:4d} 段 | root_pos 最大差 {dp:.3e} m | root_quat(xyzw) 最大差 {dq:.3e} | dof_pos 最大差 {dj:.3e} rad")
        print(f"            （对照）关节循环移位一位后 dof_pos 最大差 {dshift:.3e} rad，证明置换与源顺序都被正确使用")
        # 位置与关节是逐值拷贝，容差 0；四元数写入前做过一次归一化再落 float32，允许 1e-6 的表示误差
        if dp or dj or dq > 1e-6:
            fails.append(f"B {pool}: 与源不一致（pos {dp:.2e} / quat {dq:.2e} / dof {dj:.2e}）")

    # ---------------------------------------------------------------- C
    print("== C 四元数顺序的物理旁证（env.is_up + R_zz）==")
    for tree in (a.existing, a.root):
        for pool in POOLS:
            for f in pool_files(tree, pool, 1):
                with np.load(f, allow_pickle=False) as d:
                    q, z = np.asarray(d["root_quat"]), np.asarray(d["root_pos"][:, 2], np.float64)
                R_ok, R_bad = rot_mats(q, "xyzw"), rot_mats(q, "wxyz")
                up_ok, up_bad = np.asarray(env.is_up(z, R_ok)), np.asarray(env.is_up(z, R_bad))
                print(f"  {tree.name}/{f.name[:30]:30s} 按 xyzw: up_frac {up_ok.mean():.3f} Rzz {R_ok[:, 2, 2].mean():+.3f}"
                      f" | 误按 wxyz: up_frac {up_bad.mean():.3f} Rzz {R_bad[:, 2, 2].mean():+.3f}")
    for pool in POOLS:
        ups, starts, ends = [], [], []
        for f in pool_files(a.root, pool, a.limit):
            with np.load(f, allow_pickle=False) as d:
                q, z = np.asarray(d["root_quat"]), np.asarray(d["root_pos"][:, 2], np.float64)
            up = np.asarray(env.is_up(z, rot_mats(q, "xyzw")))
            ups.append(up.mean()); starts.append(up[0]); ends.append(up[-1])
        print(f"  {pool:9s} 全池 up_frac 均值 {np.mean(ups):.3f}（最小 {np.min(ups):.3f}）"
              f" 首帧直立比例 {np.mean(starts):.3f} 末帧直立比例 {np.mean(ends):.3f}")
        if pool == "gait" and np.mean(ups) < 0.9:
            fails.append(f"C gait: up_frac 均值 {np.mean(ups):.3f} < 0.9")
        if pool == "recovery" and np.mean(starts) > 0.1:
            fails.append(f"C recovery: 首帧直立比例 {np.mean(starts):.3f} > 0.1")

    # ---------------------------------------------------------------- D
    if not a.skip_loader:
        print("== D 真实 loader 加载（与训练同一条代码路径）==")
        s = jsim.Sim(num_envs=8, physics=False, walk_dir=str(a.root / "gait"), floor_dir=str(a.root / "recovery"))
        # 注意：loader 一律 glob 整个目录，不受 --limit 影响，所以这里拿全量帧数核对
        gait_all = sum(len(np.load(f, allow_pickle=False)["root_pos"]) for f in pool_files(a.root, "gait", 0))
        load_bank = int(np.asarray(s.walk["z"].shape[0]))
        print(f"  sim.load_bank(walk): {load_bank} 行（应 = gait 目录全量帧数 {gait_all}）")
        print(f"  resets.load(floor):  {int(s.floor['z'].shape[0])} 行（recovery 里的非直立帧）")

        def demo_dir(pool: str) -> Path:
            """--loader-sample N：用硬链接把均匀抽样的 N 段拼成一个临时目录，走完全相同的 loader 代码路径。"""
            n = a.loader_sample
            files = pool_files(a.root, pool, 0)
            if not n or n >= len(files):
                return a.root / pool
            pick = [files[i] for i in np.linspace(0, len(files) - 1, n).astype(int)]
            d = repo / ".tmp" / f"verify_loader_{pool}"
            if d.exists():
                for old in d.iterdir():
                    old.unlink()
            d.mkdir(parents=True, exist_ok=True)
            for f in pick:
                os.link(f, d / f.name)
            print(f"  （--loader-sample {n}：{pool} 临时硬链接 {len(pick)} 段 -> {d.relative_to(repo)}）")
            return d

        demos = amp.Demos(str(demo_dir("gait")), s, 10)
        win = demos.sample(jax.random.PRNGKey(0), 8)
        print(f"  amp.Demos: frames {tuple(demos.frames.shape)} starts {tuple(demos.starts.shape)} window {demos.window}")
        print(f"  Demos.sample -> {tuple(win.shape)}（期望 (8, 10, {amp.FRAME_DIM})）finite={bool(jnp.isfinite(win).all())}")
        getup = GetupDemos(str(demo_dir("recovery")), s, 10)
        win2 = getup.sample(jax.random.PRNGKey(1), 8)
        print(f"  GetupDemos: frames {tuple(getup.frames.shape)} 非直立窗口 {getup.n_windows}")
        print(f"  GetupDemos.sample -> {tuple(win2.shape)} finite={bool(jnp.isfinite(win2).all())}")
        if load_bank != gait_all:
            fails.append("D: sim.load_bank 帧数与 gait 目录不符")
        if tuple(demos.frames.shape[1:]) != (amp.FRAME_DIM,) or demos.window != 10:
            fails.append("D: Demos 特征维度不符")
        if not bool(jnp.isfinite(win).all()) or not bool(jnp.isfinite(win2).all()):
            fails.append("D: 采样窗口含非有限值")
        if getup.n_windows <= 0:
            fails.append("D: GetupDemos 没有非直立窗口")

    print(f"\n== 结果 ==\n  检查 {sum(len(pool_files(a.root, p, a.limit)) for p in POOLS)} 段 / {frames_total} 帧，失败 {len(fails)} 项")
    for f in fails:
        print("  FAIL:", f)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
