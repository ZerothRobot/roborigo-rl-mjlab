"""Extract averaged/live Actor + normalizer from a full training checkpoint."""
import argparse, dataclasses, json, sys
from pathlib import Path
import numpy as np
import jax
import jax.numpy as jnp

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from roborigo_rl_jax import env, nets, optim, amp, critic as critic_mod, train  # noqa: E402


def build_template(cfg, raw, legacy):
    key = jax.random.PRNGKey(0)
    pi = nets.pi_init(key, env.OBS_DIM, env.J)
    wm, wm_b = nets.wm_init(key, 76, 96, train.widths(cfg.wm_hidden))
    pi_mask = jax.tree.map(lambda _: False, pi)
    wm_mask = {"net": nets.muon_mask(wm["net"]) if cfg.wm_muon else jax.tree.map(lambda _: False, wm["net"])}
    t = {
        "pi": pi, "avg": jax.tree.map(jnp.copy, pi), "wm": wm, "wm_b": wm_b,
        "obs_norm": nets.rn_init(env.OBS_DIM),
        "opt_pi": optim.init(pi, pi_mask), "opt_wm": optim.init(wm, wm_mask),
        "it": jnp.zeros((), jnp.int32), "env_steps": jnp.zeros((), jnp.float32),
        "gn_ema": jnp.zeros((), jnp.float32), "wm_ema": jnp.zeros((), jnp.float32),
        "nonfinite": jnp.zeros((), jnp.int32),
        "speed_scale": jnp.ones((3,), jnp.float32),
    }
    if legacy:
        t["terrain_level"] = jnp.zeros((), jnp.int32)
        t["terrain_scale"] = jnp.zeros((), jnp.float32)
    else:
        t["speed_level"] = jnp.zeros((), jnp.int32)
        t["terrain_level"] = jnp.zeros((cfg.num_envs,), jnp.int32)
        t["terrain_scale"] = jnp.zeros((cfg.num_envs,), jnp.float32)
    if raw.get("amp_w", 0.0) > 0:
        t["amp"] = amp.init(jax.random.fold_in(key, 7), cfg.amp_frames)
        if raw.get("amp_getup", 0):
            t["amp_up"] = amp.init(jax.random.fold_in(key, 13), cfg.amp_frames)
    if raw.get("critic", 0):
        t["critic"] = critic_mod.init(jax.random.fold_in(key, 11), 100, train.widths(cfg.critic_hidden))
    return {k: t[k] for k in train.FULL_KEYS if k in t}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("run", type=Path)
    p.add_argument("checkpoint", type=Path)
    p.add_argument("--out", required=True, type=Path)
    a = p.parse_args()
    raw = json.loads((a.run / "config.json").read_text())
    names = {f.name for f in dataclasses.fields(train.Config)}
    cfg = train.Config(**{k: v for k, v in raw.items() if k in names})
    z = np.load(a.checkpoint)
    restored = None
    for legacy in (False, True):
        part = build_template(cfg, raw, legacy)
        leaves, tdef = jax.tree.flatten(part)
        print(f"legacy={legacy} template leaves={len(leaves)} checkpoint arrays={len(z.files)}", flush=True)
        if len(leaves) == len(z.files):
            restored = jax.tree.unflatten(tdef, [jnp.asarray(z[f"{i:05d}"]) for i in range(len(leaves))])
            break
    if restored is None:
        raise SystemExit("structure mismatch; no compatible template")
    for key in ("pi", "avg"):
        for i, layer in enumerate(restored[key]):
            print(key, i, {k: list(v.shape) for k, v in layer.items()})
    assert restored["obs_norm"]["mean"].shape == (env.OBS_DIM,)
    assert restored["avg"][-1]["w"].shape == (128, env.J)
    carry = {"pi": restored["pi"], "avg": restored["avg"], "obs_norm": restored["obs_norm"]}
    last = json.loads((a.run / "log.jsonl").read_text().strip().splitlines()[-1])
    meta = {"it": int(restored["it"]), "env_steps": float(restored["env_steps"]),
            "train_s": float(last.get("train_s", 0.0)), "source_full": a.checkpoint.name,
            "log_it": int(last.get("it", -1))}
    a.out.parent.mkdir(parents=True, exist_ok=True)
    train.save_policy(str(a.out), carry, meta, ode=(cfg.ode_dmax, cfg.ode_amax))
    print(json.dumps(meta, indent=2))
    print("wrote", str(a.out) + ".npz")


if __name__ == "__main__":
    main()