#!/usr/bin/env python
"""把 roborigo-retarget/amp_assets 的 canonical RoboRigo NPZ 转成 RoboRigo RL JAX 的 50 Hz 片段契约。

数据契约（全部由读源码 + 抓取现有 22 段实测确认，不是推测）：

| 目标字段        | 形状      | dtype   | 语义                                                        |
|-----------------|-----------|---------|-------------------------------------------------------------|
| fps             | ()        | int64   | 必须 50；amp.Demos/getup_amp 断言 int(fps) == 50             |
| root_pos        | (T, 3)    | float32 | base_link 世界位置 [m]，z 以地面为 0                        |
| root_quat       | (T, 4)    | float32 | base_link 世界姿态，**x, y, z, w**（唯一反直觉处，见下）    |
| root_lin_vel    | (T, 3)    | float32 | base 原点**世界系**线速度 [m/s]                             |
| root_ang_vel    | (T, 3)    | float32 | **世界系**角速度 [rad/s]（amp.frame 内部用 R^T 转到机体系） |
| dof_pos         | (T, 21)   | float32 | 关节角 [rad]，顺序 = env.DOF                                |
| dof_vel         | (T, 21)   | float32 | 关节角速度 [rad/s]，顺序 = env.DOF                          |

四元数顺序的依据（三处独立代码，全部是 xyzw 入、wxyz 出）：
  - roborigo_rl_jax/amp.py:55          x, y, z, w = d["root_quat"].T; 再 jnp.stack([w, x, y, z])
  - roborigo_rl_jax/getup_amp.py:30    同上
  - roborigo_rl_jax/sim.py:205         np.concatenate([q[:, 3:], q[:, :3]])  # xyzw -> wxyz 送进 qpos
  - roborigo_rl_jax/resets.py:37-38    _wxyz(q) = concatenate([q[:, 3:], q[:, :3]])

帧率的依据：env.SIM_DT = 0.005、DECIMATION = 4 → env.DT = 0.05 → 50 Hz；amp.Demos 直接断言 == 50，
世界模型的 dt、reset 的 cmd 25 帧窗口（0.5 s）也都按 50 Hz 写死，所以非 50 Hz 源必须重采样。

关节顺序的依据：amp.Demos 只断言 dof_pos.shape[1] == env.J，顺序被 sim.key_positions（FK）和
env.DEFAULT_Q / KP / KD / 软限位按 env.DOF 解释，顺序错了不报错但 FK 与奖励全错，因此这里按名字重排并断言。

配套文件：amp.Demos / getup_amp.GetupDemos / resets.load / sim.load_bank 都只 glob "*.npz"
（grep 全包：除 ckpt/config.json 外没有读任何 json），**没有 per-file 权重或类别标签文件**；
类别标签不参与加载。 locomotion AMP 默认使用片段均衡 + 指令分箱匹配采样；get-up 保持窗口均匀采样。
因此本转换器只产出 npz + 一份给人和后续工具看的 manifest.json，manifest 放在池塘目录之外，
不会被任何 loader 读到，也不影响 glob。

用法：
  python tools/convert_from_amp_assets.py --limit 3     # 快速验证（每个池塘前 3 个）
  python tools/convert_from_amp_assets.py              # 全量
  python tools/convert_from_amp_assets.py --verify-only  # 只校验已产出的树

幂等：已存在且 (源文件 sha256, 契约版本, 输出字节数) 与 manifest 记录一致的片段直接跳过，
不会产生重复文件；--force 强制重转，--prune 删除 manifest 之外的陈旧 npz。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import time
from pathlib import Path

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from roborigo_rl_jax import env  # noqa: E402  只读 env.DOF / env.J，不启动仿真、不训练

OUT_FPS = 50  # 1 / env.DT，见上面的帧率依据
CONTRACT_VERSION = "roborigo-rl-jax/clip-v1"
FIELDS = ("fps", "root_pos", "root_quat", "root_lin_vel", "root_ang_vel", "dof_pos", "dof_vel")
POOLS = ("gait", "recovery")
QUAT_TOL = 1e-4  # 输出四元数模长的允许偏差（float32 存储后实测 < 1e-7）
REPO = Path(__file__).resolve().parents[1]


# ------------------------------------------------------------------ 小工具
def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def sign_continuous(q: np.ndarray) -> np.ndarray:
    """把 wxyz 四元数序列翻到同一条短弧上（相邻帧 dot >= 0）。

    源数据的四元数本身无符号跳变（provenance 里 quat_sign_flips = 0），但重采样做 nlerp 前必须有这个保证，
    否则 0.5*(q_i + q_{i+1}) 会在符号翻转处退化成 0 向量。四元数 q 与 -q 表示同一旋转，翻符号不改变姿态。
    """
    q = q.copy()
    for i in range(1, len(q)):
        if np.dot(q[i - 1], q[i]) < 0:
            q[i] = -q[i]
    return q


def expected_frames(n_in: int, fps_in: float, fps_out: float) -> tuple[int, int | None]:
    """目标帧数与整数倍率（None 表示需要插值）。

    整数倍率必须走整数除法：第一次实现用 floor((n_in-1)/fps_in*fps_out)+1，253/50*50 在 float64 下得到
    252.99999999999997，floor 后少 1 帧；实测 621 段里有 34 段因此各丢 1 帧，被 provenance 帧数对账抓出。
    """
    ratio = fps_in / fps_out
    stride = int(round(ratio))
    if stride >= 1 and abs(ratio - stride) < 1e-9:
        return (n_in - 1) // stride + 1, stride
    return int(np.floor((n_in - 1) * ratio + 1e-9)) + 1, None


def grid(n_in: int, fps_in: float, fps_out: float):
    """时间栅格：整数倍率走精确抽帧（stride），否则按时间戳线性插值。

    两种情形都保持总时长 (n_in-1)/fps_in 不变、末帧落在源末帧上，与仓库自带的
    tools/convert_motions.py、tools/convert_roborigo_motions.py 用同一公式（项目内一致）。
    50 Hz 源 → ratio = 1 → stride = 1 → n_out = n_in，是恒等变换，不做任何数值改动。
    """
    n_out, stride = expected_frames(n_in, fps_in, fps_out)
    if stride is not None:
        return "exact", np.arange(n_out) * stride, n_out, stride
    t = np.arange(n_out) * (fps_in / fps_out)
    i0 = np.minimum(np.floor(t).astype(np.int64), n_in - 2)
    return "interpolated", (i0, t - i0), n_out, None


def apply_grid(a: np.ndarray, g) -> np.ndarray:
    """把 (T, ...) 的信号放到目标栅格上；线性插值逐列进行（位置/速度/关节角都是欧氏量）。"""
    idx, n_out = g[1], g[2]
    if g[0] == "exact":
        return a[idx]
    i0, f = idx
    return a[i0] * (1.0 - f[:, None]) + a[i0 + 1] * f[:, None]


# ------------------------------------------------------------------ 转换
def convert_clip(src: Path, dst: Path, root_name: str, target_fps: int) -> dict:
    """单个片段：canonical (wxyz, 名字索引) -> 契约 (xyzw, env.DOF 顺序, target_fps)。"""
    with np.load(src, allow_pickle=False) as d:
        fps_in = float(d["fps"])
        n_in = len(d["joint_pos"])
        if not np.isfinite(fps_in) or fps_in <= 0 or n_in < 2:
            raise ValueError(f"{src}: 非法 fps={fps_in} 或帧数={n_in}")

        # 关节顺序：源名字带 "_joint" 后缀，env.DOF 不带；按名字取置换，杜绝"顺序错但不报错"的静默错误
        joint_names = [str(x).removesuffix("_joint") for x in d["joint_names"]]
        if len(joint_names) != env.J or set(joint_names) != set(env.DOF):
            raise ValueError(f"{src}: 关节集合与 env.DOF 不一致（{len(joint_names)} vs {env.J}）")
        order = [joint_names.index(name) for name in env.DOF]

        body_names = [str(x) for x in d["body_names"]]
        if root_name not in body_names:
            raise ValueError(f"{src}: 找不到 root body {root_name}，现有 {body_names}")
        root = body_names.index(root_name)

        q_wxyz = np.asarray(d["body_quat_w"][:, root], np.float64)
        norm = np.linalg.norm(q_wxyz, axis=-1)
        if not np.all(np.isfinite(q_wxyz)) or norm.min() < 1e-8:
            raise ValueError(f"{src}: root 四元数非法")
        q_wxyz = sign_continuous(q_wxyz / norm[:, None])
        signals = {
            # 世界系量直接取，无需旋转/单位换算：m、m/s、rad/s
            "root_pos": np.asarray(d["body_pos_w"][:, root], np.float64),
            "root_lin_vel": np.asarray(d["body_lin_vel_w"][:, root], np.float64),
            "root_ang_vel": np.asarray(d["body_ang_vel_w"][:, root], np.float64),
            "dof_pos": np.asarray(d["joint_pos"][:, order], np.float64),
            "dof_vel": np.asarray(d["joint_vel"][:, order], np.float64),
        }

    g = grid(n_in, fps_in, float(target_fps))
    out = {k: apply_grid(v, g).astype(np.float32) for k, v in signals.items()}
    quat = apply_grid(q_wxyz, g)
    if g[0] == "interpolated":  # nlerp 之后重新归一化（精确抽帧时模长已经是 1，不必动）
        quat = quat / np.linalg.norm(quat, axis=-1, keepdims=True)
    out["root_quat"] = quat[:, [1, 2, 3, 0]].astype(np.float32)  # wxyz -> xyzw，契约要求
    for key, value in out.items():
        if not np.isfinite(value).all():
            raise ValueError(f"{src}: 转换后 {key} 含 NaN/Inf")

    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix(".npz.tmp")  # 不以 .npz 结尾：转换过程中不会被 *.npz glob 抓到
    # 键顺序按契约固定（现有 22 段的键顺序即 FIELDS，转换器自检也按这个顺序比对）
    payload = {"fps": np.asarray(target_fps, np.int64), "root_pos": out["root_pos"], "root_quat": out["root_quat"],
               "root_lin_vel": out["root_lin_vel"], "root_ang_vel": out["root_ang_vel"],
               "dof_pos": out["dof_pos"], "dof_vel": out["dof_vel"]}  # fmt: skip
    assert tuple(payload) == FIELDS
    with open(tmp, "wb") as f:
        np.savez(f, **payload)
    os.replace(tmp, dst)  # 原子替换：并发/中断都不会留下半个 npz

    return {
        "file": dst.name,
        "pool": dst.parent.name,
        "source": src.as_posix(),
        "source_sha256": sha256_file(src),
        "source_fps": fps_in,
        "fps": int(target_fps),
        "frames_in": int(n_in),
        "frames_out": int(g[2]),
        "resampling": g[0],
        "stride": g[3],
        "seconds": g[2] / float(target_fps),
        "out_bytes": dst.stat().st_size,
    }


# ------------------------------------------------------------------ 自检（写盘后重新读回来验）
def check_clip(path: Path, rec: dict | None = None) -> dict:
    """重新加载刚写出的 npz，做字段级校验。任何一项不过都抛错，绝不"写完就走"。"""
    problems: list[str] = []
    with np.load(path, allow_pickle=False) as d:
        keys = tuple(d.files)
        if keys != FIELDS:
            problems.append(f"字段/顺序不符: {keys} != {FIELDS}")
        fps = float(d["fps"]) if "fps" in d.files else float("nan")
        if not (np.isfinite(fps) and fps == OUT_FPS and d["fps"].shape == ()):
            problems.append(f"fps 非法: {fps} shape={d['fps'].shape}")
        T = len(d["root_pos"])
        if rec is not None and T != rec["frames_out"]:
            problems.append(f"帧数与 manifest 不符: {T} != {rec['frames_out']}")
        shape_ok = {"root_pos": (T, 3), "root_quat": (T, 4), "root_lin_vel": (T, 3), "root_ang_vel": (T, 3),
                    "dof_pos": (T, env.J), "dof_vel": (T, env.J)}  # fmt: skip
        for k, want in shape_ok.items():
            a = d[k]
            if a.shape != want:
                problems.append(f"{k} 形状 {a.shape} != {want}")
            if a.dtype != np.float32:
                problems.append(f"{k} dtype {a.dtype} != float32")
            if not np.isfinite(a).all():
                problems.append(f"{k} 含 NaN/Inf")
        qn = np.linalg.norm(np.asarray(d["root_quat"], np.float64), axis=-1)
        if np.abs(qn - 1.0).max() > QUAT_TOL:
            problems.append(f"四元数未归一化，最大偏差 {np.abs(qn - 1.0).max():.3e}")
        z = np.asarray(d["root_pos"][:, 2])
        stats = {"frames": int(T), "quat_norm_max_dev": float(np.abs(qn - 1.0).max()),
                 "root_z_min": float(z.min()), "root_z_max": float(z.max()),
                 "dof_absmax": float(np.abs(d["dof_pos"]).max()),
                 "speed_xy_max": float(np.linalg.norm(d["root_lin_vel"][:, :2], axis=-1).max()),
                 "ang_vel_absmax": float(np.abs(d["root_ang_vel"]).max())}
    if problems:
        raise AssertionError(f"{path}: " + "; ".join(problems))
    return {"ok": True, **stats}


# ------------------------------------------------------------------ manifest
def load_manifest(path: Path) -> dict:
    if path.exists():
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return {}
    return {}


def write_manifest(path: Path, manifest: dict) -> None:
    tmp = path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(manifest, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def provenance_map(src_root: Path) -> dict[tuple[str, str], dict]:
    """源侧 provenance.json 的 (pool, basename) -> 记录；只做 manifest 里的信息透传与帧数对账。"""
    p = src_root / "provenance.json"
    if not p.exists():
        return {}
    try:
        recs = json.loads(p.read_text(encoding="utf-8")).get("records", {})
    except json.JSONDecodeError:
        return {}
    out = {}
    for pool, items in recs.items():
        for r in items:
            out[(pool, os.path.basename(str(r.get("file", ""))))] = r
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--src", type=Path, default=REPO.parent / "roborigo-retarget" / "amp_assets",
                    help="源根目录（含 gait/ recovery/ provenance.json）")
    ap.add_argument("--dst", type=Path, default=REPO / "data" / "roborigo_v2", help="输出根目录（新建，不覆盖 data/roborigo）")
    ap.add_argument("--limit", type=int, default=0, help="每个池塘只转前 N 个文件（0 = 全量）")
    ap.add_argument("--fps", type=int, default=OUT_FPS, help="目标帧率，必须 50（项目写死）")
    ap.add_argument("--pools", nargs="+", choices=POOLS, default=list(POOLS), help="只转换指定池塘；默认 gait recovery")
    ap.add_argument("--root", default="base_link", help="根刚体名")
    ap.add_argument("--force", action="store_true", help="忽略已有产物，全部重转")
    ap.add_argument("--prune", action="store_true", help="删除输出目录里 manifest 之外（陈旧）的 npz")
    ap.add_argument("--verify-only", action="store_true", help="只校验已有输出，不转换")
    a = ap.parse_args()

    if a.fps != OUT_FPS:
        print(f"[convert] 目标帧率只能是 {OUT_FPS}（env.DT = 0.05 写死；amp.Demos 断言 int(fps) == 50）", file=sys.stderr)
        return 2
    manifest_path = a.dst / "manifest.json"
    old = load_manifest(manifest_path)
    old_records = {(rec.get("pool"), rec.get("file")): rec for pool in POOLS for rec in old.get("pools", {}).get(pool, [])}
    prov = provenance_map(a.src)

    converted, skipped, records, checks, warnings = 0, 0, {p: [] for p in POOLS}, {"checked": 0, "problems": []}, []
    t0 = time.time()
    for pool in a.pools:
        src_dir, dst_dir = a.src / pool, a.dst / pool
        if not src_dir.is_dir():
            print(f"[convert] 跳过缺失池塘 {src_dir}", file=sys.stderr)
            continue
        files = sorted(src_dir.glob("*.npz"))
        if not files:
            raise FileNotFoundError(f"{src_dir} 里没有 npz")
        if a.limit and a.limit > 0:
            files = files[: a.limit]
        for src in files:
            out = dst_dir / src.name
            prev = old_records.get((pool, src.name))
            # 复用条件里带一条"帧数自洽"检查：即使 sha/字节数都对，只要记录的 frames_out 与
            # (frames_in, source_fps) 推出的目标帧数不符，就说明是旧版取整 bug 的产物，必须重转。
            fresh_enough = False
            if prev is not None and prev.get("frames_in") and prev.get("source_fps"):
                fresh_enough = prev["frames_out"] == expected_frames(int(prev["frames_in"]), float(prev["source_fps"]), float(a.fps))[0]
            reusable = (not a.force and out.exists() and prev is not None and fresh_enough
                        and prev.get("source_sha256") == sha256_file(src)
                        and prev.get("contract_version", CONTRACT_VERSION) == CONTRACT_VERSION
                        and prev.get("out_bytes") == out.stat().st_size)
            if a.verify_only:
                if not out.exists():
                    warnings.append(f"缺产物: {out}")
                    continue
                rec = prev or {"file": src.name, "pool": pool, "source": str(src)}
            elif reusable:
                rec = prev
                skipped += 1
            else:
                rec = convert_clip(src, out, a.root, a.fps)
                rec["contract_version"] = CONTRACT_VERSION
                converted += 1

            # 每一个片段（新转的、跳过的、verify-only 的）都重新读回来校验
            stats = check_clip(out, rec if not a.verify_only else None)
            checks["checked"] += 1
            checks.setdefault("frames", 0)
            checks["frames"] += stats["frames"]
            rec = {**rec, "check": stats}

            # provenance 透传（类别/来源库/质检数值），并做帧数对账
            pr = prov.get((pool, src.name))
            if pr:
                rec["provenance"] = {k: pr[k] for k in ("source_library", "source_clip", "source_category", "motion_type", "licence") if k in pr}
                if "frames" in pr and int(pr["frames"]) != rec["frames_out"]:
                    warnings.append(f"{src.name}: provenance frames={pr['frames']} 与转换后 {rec['frames_out']} 不一致")
            rec["source"] = src.as_posix()
            records[pool].append(rec)
        print(f"[convert] {pool}: {len(records[pool])} 段", flush=True)

    # 幂等性/完整性旁证：输出目录里有没有 manifest 之外的文件
    extra = []
    for pool in a.pools:
        d = a.dst / pool
        if d.is_dir():
            known = {r["file"] for r in records[pool]}
            extra += [p.as_posix() for p in sorted(d.glob("*.npz")) if p.name not in known]
    if extra:
        warnings.append(f"输出目录中有 {len(extra)} 个 manifest 之外的 npz（--limit 或改动源后的残留）：{extra[:3]}")
        if a.prune:
            for e in extra:
                Path(e).unlink()
            warnings.append(f"已 --prune 删除 {len(extra)} 个残留")

    totals = {}
    for pool in a.pools:
        rs = records[pool]
        if not rs:
            continue
        frames = sum(r["check"]["frames"] for r in rs)
        totals[pool] = {"clips": len(rs), "frames": frames, "seconds": frames / a.fps, "hours": frames / a.fps / 3600}

    manifest = {
        "built": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "contract_version": CONTRACT_VERSION,
        "generator": "tools/convert_from_amp_assets.py",
        "source_root": str(a.src),
        "out_root": str(a.dst),
        "contract": {"fps": a.fps, "root_body": a.root, "quat": "xyzw",
                     "dof_order": list(env.DOF), "fields": list(FIELDS),
                     "note": "只 glob *.npz；locomotion AMP 默认片段均衡 + 指令分箱匹配，get-up 保持窗口均匀采样"},  # fmt: skip
        "limit": a.limit or None,
        "complete": not a.limit,  # --limit 跑出来的是子集，标记出来免得误用
        "counts": {"converted": converted, "skipped_identical": skipped, "checked": checks["checked"]},
        "totals": totals,
        "warnings": warnings,
        "pools": records,
    }
    write_manifest(manifest_path, manifest)

    print(f"\n[convert] 转换 {converted} 段 / 复用 {skipped} 段 / 自检 {checks['checked']} 段通过"
          f"（{time.time() - t0:.1f} s）")
    for pool, t in totals.items():
        print(f"[convert] {pool:9s} {t['clips']:4d} 段 {t['frames']:7d} 帧 {t['seconds']:9.1f} s {t['hours']:.3f} h")
    for w in warnings:
        print(f"[convert] 警告: {w}")
    print(f"[convert] manifest -> {manifest_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
