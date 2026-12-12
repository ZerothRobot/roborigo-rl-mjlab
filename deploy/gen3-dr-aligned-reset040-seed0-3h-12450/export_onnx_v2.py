"""Export a RoboRigo RL-JAX velocity policy (JSON manifest + BIN weights) to ONNX.

Usage:
    python tools/export_onnx_v2.py <manifest.json> <weights.bin> <golden.json> --out <dir> [--name NAME]

Outputs:
    <name>.onnx              obs(1,288) -> raw action(1,21)
    <name>-ode.onnx          obs(1,288) + prev action(1,21) -> integrated action(1,21)

The graph bakes the observation normalizer (mean/var, eps, clip +-10) so callers only feed the
unscaled 288-d observation. Both files are fp32; the exported bf16-dot behaviour of the training
code is not reproduced bit-exactly, so the script reports the measured deviation against the
golden cases (expected to be far below actuator resolution).
"""
import argparse
import json
from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper
import onnxruntime as ort


def load_policy(manifest_path, weights_path):
    manifest = json.loads(Path(manifest_path).read_text())
    blob = np.fromfile(weights_path, dtype=np.float32)
    # manifest offsets are byte offsets (as in the browser loader), lengths are element counts
    tensors = {name: blob[info["offset"] // 4: info["offset"] // 4 + info["length"]].reshape(info["shape"])
               for name, info in manifest["tensors"].items()}
    return manifest, tensors


def build_graph(manifest, tensors, with_ode, bf16=False):
    dim_in = manifest["inputDim"]
    dim_out = manifest["outputDim"]
    layers = sorted({int(k.split("/")[1]) for k in tensors if k.endswith("/w")})

    mean = tensors["norm/mean"]
    var = tensors["norm/var"]
    eps = float(manifest["normalizerEps"])
    clip = float(manifest["obsClip"])
    scale = (1.0 / np.sqrt(var + eps)).astype(np.float32)
    bias = (-mean * scale).astype(np.float32)

    initializers = [
        numpy_helper.from_array(scale.reshape(1, -1), "norm_scale"),
        numpy_helper.from_array(bias.reshape(1, -1), "norm_bias"),
    ]
    nodes = [
        helper.make_node("Mul", ["obs", "norm_scale"], ["norm_mul"]),
        helper.make_node("Add", ["norm_mul", "norm_bias"], ["norm_y"]),
        helper.make_node("Clip", ["norm_y", "clip_min", "clip_max"], ["x0"]),
    ]
    initializers += [
        numpy_helper.from_array(np.array(-clip, np.float32), "clip_min"),
        numpy_helper.from_array(np.array(clip, np.float32), "clip_max"),
    ]

    prev = "x0"
    for index in layers:
        w = tensors[f"layers/{index}/w"].astype(np.float32)
        b = tensors[f"layers/{index}/b"].astype(np.float32)
        w_name, b_name = f"l{index}_w", f"l{index}_b"
        initializers += [numpy_helper.from_array(w, w_name), numpy_helper.from_array(b, b_name)]
        if bf16:
            # emulate the training code: round each layer input to bfloat16, accumulate in fp32
            nodes += [
                helper.make_node("Cast", [prev], [f"l{index}_bf"], to=TensorProto.BFLOAT16),
                helper.make_node("Cast", [f"l{index}_bf"], [f"l{index}_bf32"], to=TensorProto.FLOAT),
            ]
            nodes.append(helper.make_node("MatMul", [f"l{index}_bf32", w_name], [f"l{index}_mm"]))
        else:
            nodes.append(helper.make_node("MatMul", [prev, w_name], [f"l{index}_mm"]))
        nodes.append(helper.make_node("Add", [f"l{index}_mm", b_name], [f"l{index}_fc"]))
        if f"layers/{index}/ln_g" in tensors:
            g = tensors[f"layers/{index}/ln_g"].astype(np.float32)
            bb = tensors[f"layers/{index}/ln_b"].astype(np.float32)
            initializers += [numpy_helper.from_array(g, f"l{index}_g"), numpy_helper.from_array(bb, f"l{index}_bb")]
            initializers += [numpy_helper.from_array(np.array(1e-6, np.float32), f"l{index}_eps")]
            nodes += [
                helper.make_node("ReduceMean", [f"l{index}_fc"], [f"l{index}_mean"], axes=[-1], keepdims=1),
                helper.make_node("Sub", [f"l{index}_fc", f"l{index}_mean"], [f"l{index}_ctr"]),
                helper.make_node("Mul", [f"l{index}_ctr", f"l{index}_ctr"], [f"l{index}_sq"]),
                helper.make_node("ReduceMean", [f"l{index}_sq"], [f"l{index}_var"], axes=[-1], keepdims=1),
                helper.make_node("Add", [f"l{index}_var", f"l{index}_eps"], [f"l{index}_vareps"]),
                helper.make_node("Sqrt", [f"l{index}_vareps"], [f"l{index}_std"]),
                helper.make_node("Div", [f"l{index}_ctr", f"l{index}_std"], [f"l{index}_norm"]),
                helper.make_node("Mul", [f"l{index}_norm", f"l{index}_g"], [f"l{index}_ng"]),
                helper.make_node("Add", [f"l{index}_ng", f"l{index}_bb"], [f"l{index}_ln"]),
            ]
            out = f"l{index}_ln"
        else:
            out = f"l{index}_fc"
        if index == layers[-1]:
            prev = out
            continue
        nodes.append(helper.make_node("Elu", [out], [f"l{index}_elu"], alpha=1.0))
        prev = f"l{index}_elu"

    inputs = [helper.make_tensor_value_info("obs", TensorProto.FLOAT, [1, dim_in])]
    if with_ode:
        ode = manifest["ode"]
        dmax = float(ode["dmax"])
        amax = float(ode["amax"])
        initializers += [numpy_helper.from_array(np.array(-dmax, np.float32), "dmax_lo"),
                         numpy_helper.from_array(np.array(dmax, np.float32), "dmax_hi"),
                         numpy_helper.from_array(np.array(-amax, np.float32), "amax_lo"),
                         numpy_helper.from_array(np.array(amax, np.float32), "amax_hi")]
        nodes += [
            helper.make_node("Clip", [prev, "dmax_lo", "dmax_hi"], ["raw_clipped"]),
            helper.make_node("Add", ["prev_action", "raw_clipped"], ["ode_sum"]),
            helper.make_node("Clip", ["ode_sum", "amax_lo", "amax_hi"], ["action"]),
        ]
        inputs.append(helper.make_tensor_value_info("prev_action", TensorProto.FLOAT, [1, dim_out]))
        outputs = [helper.make_tensor_value_info("action", TensorProto.FLOAT, [1, dim_out])]
    else:
        outputs = [helper.make_tensor_value_info(prev, TensorProto.FLOAT, [1, dim_out])]

    graph = helper.make_graph(nodes, "roborigo_rl_jax_actor", inputs, outputs, initializers)
    model = helper.make_model(graph, opset_imports=[helper.make_opsetid("", 17)], producer_name="roborigo-rl-jax")
    model.ir_version = 8
    return model


def check(model, manifest, golden_path):
    golden = json.loads(Path(golden_path).read_text())
    session = ort.InferenceSession(model.SerializeToString(), providers=["CPUExecutionProvider"])
    out_name = session.get_outputs()[0].name
    in_names = [x.name for x in session.get_inputs()]
    raw_err, raw_jax_err, act_err = 0.0, 0.0, 0.0
    out_dim = manifest["outputDim"]
    for i, obs in enumerate(golden["rawObs"]):
        feed = {"obs": np.asarray(obs, np.float32).reshape(1, -1)}
        if "prev_action" in in_names:
            prev = np.asarray(golden.get("previousAction", [np.zeros(out_dim)] * len(golden["rawObs"]))[i], np.float32).reshape(1, -1)
            feed["prev_action"] = prev
        out = session.run([out_name], feed)[0].reshape(-1)
        if out_name == "action" and "expectedIntegrated" in golden:
            act_err = max(act_err, float(np.max(np.abs(out - np.asarray(golden["expectedIntegrated"][i])))))
        else:
            if "expectedRaw" in golden:
                raw_err = max(raw_err, float(np.max(np.abs(out - np.asarray(golden["expectedRaw"][i])))))
            if "jaxRaw" in golden:
                raw_jax_err = max(raw_jax_err, float(np.max(np.abs(out - np.asarray(golden["jaxRaw"][i])))))
    return raw_err, raw_jax_err, act_err, len(golden["rawObs"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest")
    parser.add_argument("weights")
    parser.add_argument("golden")
    parser.add_argument("--out", required=True)
    parser.add_argument("--name", default=None)
    parser.add_argument("--bf16", action="store_true", help="round each layer input to bfloat16 (matches training numerics bit-closer)")
    args = parser.parse_args()

    manifest, tensors = load_policy(args.manifest, args.weights)
    name = args.name or Path(args.manifest).stem
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    raw_model = build_graph(manifest, tensors, with_ode=False, bf16=args.bf16)
    onnx.checker.check_model(raw_model)
    raw_path = out / f"{name}.onnx"
    onnx.save(raw_model, raw_path)
    raw_err, raw_jax_err, _, cases = check(raw_model, manifest, args.golden)

    ode_model = build_graph(manifest, tensors, with_ode=True, bf16=args.bf16)
    onnx.checker.check_model(ode_model)
    ode_path = out / f"{name}-ode.onnx"
    onnx.save(ode_model, ode_path)
    _, _, act_err, _ = check(ode_model, manifest, args.golden)

    a_scale = np.asarray(manifest["actionScale"], np.float32)
    print(json.dumps({
        "raw": str(raw_path),
        "ode": str(ode_path),
        "cases": cases,
        "rawVsJsMaxAbs": raw_err,
        "rawVsJaxMaxAbs": raw_jax_err,
        "actionVsJsMaxAbs": act_err,
        "worstJointTargetDeg": float(np.degrees(np.max(np.abs(raw_err * a_scale)))),
        "inputDim": manifest["inputDim"],
        "outputDim": manifest["outputDim"],
    }, indent=2))


if __name__ == "__main__":
    main()
