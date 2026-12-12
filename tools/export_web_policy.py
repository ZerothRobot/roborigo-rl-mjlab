"""Export a RoboRigo RL JAX averaged actor for the dependency-free browser runtime.

The browser manifest describes float32 tensors in a companion .bin file. Weights are
pre-rounded to bfloat16 because nets.mlp_apply uses bfloat16 dots with fp32 output;
the JavaScript runtime applies the same rounding to every layer input.

Example:
  python tools/export_web_policy.py .tmp/roborigo-0020.npz \
    --metadata .tmp/roborigo-0020.json --out viewer/public/policy
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import jax
import jax.numpy as jnp
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from roborigo_rl_jax import env, nets  # noqa: E402


def bf16(x: np.ndarray) -> np.ndarray:
    """Round float32 values to bfloat16, returned as exact float32 values."""
    a = np.asarray(x, dtype=np.float32)
    u = a.view(np.uint32)
    rounded = (u + np.uint32(0x7FFF) + ((u >> np.uint32(16)) & np.uint32(1))) & np.uint32(0xFFFF0000)
    return rounded.view(np.float32)


def layer_norm(x: np.ndarray, gamma: np.ndarray, beta: np.ndarray) -> np.ndarray:
    mean = np.mean(x, axis=-1, keepdims=True, dtype=np.float64).astype(np.float32)
    var = np.mean((x - mean) ** 2, axis=-1, keepdims=True, dtype=np.float64).astype(np.float32)
    return (x - mean) * (1.0 / np.sqrt(var + 1e-6)) * gamma + beta


def browser_mlp(layers, norm, obs):
    """NumPy equivalent of viewer/src/policy.js (bf16 inputs, fp32 storage)."""
    x = np.asarray(obs, dtype=np.float32)
    x = np.clip((x - norm["mean"]) / np.sqrt(norm["var"] + 1e-4), -10.0, 10.0).astype(np.float32)
    for i, layer in enumerate(layers):
        h = bf16(x)
        w = bf16(layer["w"])
        # JavaScript accumulates each output in a Number and rounds on Float32Array write.
        y = (h.astype(np.float64) @ w.astype(np.float64)).astype(np.float32) + layer["b"]
        if i + 1 == len(layers):
            x = y.astype(np.float32)
        else:
            if "ln_g" in layer:
                y = layer_norm(y, layer["ln_g"], layer["ln_b"])
            x = np.where(y > 0, y, np.expm1(y)).astype(np.float32)
    return x


def ode_step(raw, previous, dmax, amax):
    integrated = previous + np.clip(raw, -dmax, dmax)
    return np.clip(integrated, -amax, amax).astype(np.float32)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("checkpoint", type=Path)
    p.add_argument("--metadata", type=Path, default=None)
    p.add_argument("--out", type=Path, default=ROOT / "viewer" / "public" / "policy")
    p.add_argument("--name", default="latest")
    p.add_argument("--which", choices=("avg", "live"), default="avg")
    p.add_argument("--golden", type=int, default=8)
    p.add_argument("--drop-zero-phase", action="store_true",
                   help="Drop the four frames' zeroed phase sin/cos channels (296-D terrain actor -> 288-D web actor)")
    args = p.parse_args()

    checkpoint = args.checkpoint.resolve()
    metadata_path = args.metadata or checkpoint.with_suffix(".json")
    metadata = json.loads(metadata_path.read_text(encoding="utf-8")) if metadata_path.exists() else {}
    z = np.load(checkpoint, allow_pickle=False)
    layers = []
    i = 0
    while f"{args.which}/{i}/w" in z.files:
        layers.append({key.split("/")[-1]: np.asarray(z[key], dtype=np.float32)
                       for key in z.files if key.startswith(f"{args.which}/{i}/")})
        i += 1
    if not layers or layers[-1]["w"].shape[1] != env.J:
        raise ValueError(f"{checkpoint}: expected a {env.J}-joint {args.which} actor")
    norm = {"mean": np.asarray(z["obs_norm/mean"], np.float32), "var": np.asarray(z["obs_norm/var"], np.float32)}
    if norm["mean"].shape != (env.OBS_DIM,):
        raise ValueError(f"expected {env.OBS_DIM}-D observations, got {norm['mean'].shape}")
    dmax = float(z["ode/dmax"]) if "ode/dmax" in z.files else 0.0
    amax = float(z["ode/amax"]) if "ode/amax" in z.files else 0.0
    export_dim, export_frame_dim = env.OBS_DIM, env.FRAME_DIM
    source_contract = None
    if args.drop_zero_phase:
        if env.OBS_DIM != 296 or env.FRAME_DIM != 74 or env.HIST != 4:
            raise ValueError(f"zero-phase compaction expects 4x74=296 observations, got {env.HIST}x{env.FRAME_DIM}={env.OBS_DIM}")
        keep = np.asarray([i for i in range(env.OBS_DIM) if i % env.FRAME_DIM not in (9, 10)], dtype=np.int32)
        layers[0]["w"] = np.ascontiguousarray(layers[0]["w"][keep, :])
        norm = {key: np.ascontiguousarray(value[keep]) for key, value in norm.items()}
        export_dim, export_frame_dim = 288, 72
        source_contract = {"inputDim": 296, "frameDim": 74, "history": 4,
                           "droppedPerFrame": [9, 10], "reason": "terrain actor phase inputs are always zero"}
    args.out.mkdir(parents=True, exist_ok=True)
    tensors = {}
    chunks = []
    offset = 0

    def add(name, value):
        nonlocal offset
        a = np.ascontiguousarray(value, dtype=np.float32)
        tensors[name] = {"offset": offset, "length": int(a.size), "shape": list(a.shape), "dtype": "float32"}
        chunks.append(a.view(np.uint8).tobytes())
        offset += a.nbytes

    add("norm/mean", norm["mean"])
    add("norm/var", norm["var"])
    for i, layer in enumerate(layers):
        for key in ("w", "b", "ln_g", "ln_b"):
            if key in layer:
                # Only weights are quantized on export. Runtime layer inputs are quantized separately.
                add(f"layers/{i}/{key}", bf16(layer[key]) if key == "w" else layer[key])
    bin_name = f"{args.name}.bin"
    (args.out / bin_name).write_bytes(b"".join(chunks))

    rng = np.random.default_rng(8550)
    raw_obs = rng.normal(0.0, 1.0, size=(args.golden, export_dim)).astype(np.float32)
    previous = rng.uniform(-1.0, 1.0, size=(args.golden, env.J)).astype(np.float32)
    js_raw, js_integrated, jax_raw, jax_integrated = [], [], [], []
    jax_layers = [{k: jnp.asarray(v) for k, v in layer.items()} for layer in layers]
    jax_norm = {k: jnp.asarray(v) for k, v in norm.items()}
    for obs, prev in zip(raw_obs, previous):
        js_action = browser_mlp(layers, norm, obs)
        js_raw.append(js_action.tolist())
        js_integrated.append(ode_step(js_action, prev, dmax, amax).tolist())
        normalized = jnp.clip(nets.rn_apply(jax_norm, jnp.asarray(obs)), -10.0, 10.0)
        action = np.asarray(nets.pi_apply(jax_layers, normalized), dtype=np.float32)
        jax_raw.append(action.tolist())
        jax_integrated.append(np.asarray(nets.ode_step(jnp.asarray(action), jnp.asarray(prev), dmax or None, amax or None), np.float32).tolist())
    raw_delta = float(np.max(np.abs(np.asarray(js_raw) - np.asarray(jax_raw))))
    integrated_delta = float(np.max(np.abs(np.asarray(js_integrated) - np.asarray(jax_integrated))))

    manifest = {
        "format": "roborigo-rl-jax-browser-mlp-v1",
        "name": args.name,
        "label": f"RoboRigo · iteration {metadata.get('it', 'unknown')} · {args.which}",
        "sourceCheckpoint": checkpoint.name,
        "iteration": int(metadata.get("it", -1)),
        "trainSeconds": float(metadata.get("train_s", 0.0)),
        "envSteps": float(metadata.get("env_steps", 0.0)),
        "weights": bin_name,
        "byteLength": offset,
        "policy": args.which,
        "inputDim": export_dim,
        "outputDim": env.J,
        "frameDim": export_frame_dim,
        "history": env.HIST,
        **({"sourceContract": source_contract} if source_contract else {}),
        "gait": {"period": env.GAIT_PERIOD, "offsets": env.GAIT_OFFSETS.tolist(), "stanceRatio": env.GAIT_STANCE},
        "controlHz": int(round(1.0 / env.DT)),
        "obsClip": 10.0,
        "normalizerEps": 0.01 ** 2,
        "activation": "elu",
        "outputActivation": "linear",
        "precision": "bf16-dot-fp32-storage",
        "ode": {"dmax": dmax, "amax": amax, "dt": env.DT},
        "joints": list(env.DOF),
        "defaultQ": env.DEFAULT_Q.tolist(),
        "actionScale": env.ACTION_SCALE.tolist(),
        "kp": env.KP.tolist(),
        "kd": env.KD.tolist(),
        "effort": env.EFFORT.tolist(),
        "frictionStatic": env.FS.tolist(),
        "frictionDynamic": env.FD.tolist(),
        "frictionVelocity": env.VA,
        "tensors": tensors,
        "validation": {"jaxRawMaxAbs": raw_delta, "jaxOdeMaxAbs": integrated_delta},
    }
    (args.out / f"{args.name}.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    golden = {
        "format": "roborigo-rl-jax-browser-golden-v1",
        "manifest": f"{args.name}.json",
        "rawObs": raw_obs.tolist(),
        "previousAction": previous.tolist(),
        "expectedRaw": js_raw,
        "expectedIntegrated": js_integrated,
        "jaxRaw": jax_raw,
        "jaxIntegrated": jax_integrated,
    }
    (args.out / "golden.json").write_text(json.dumps(golden, separators=(",", ":")) + "\n", encoding="utf-8")
    print(json.dumps({"manifest": str(args.out / f'{args.name}.json'), "iteration": manifest["iteration"],
                      "weightsMiB": offset / 2**20, "jaxRawMaxAbs": raw_delta, "jaxOdeMaxAbs": integrated_delta}, indent=2))


if __name__ == "__main__":
    main()
