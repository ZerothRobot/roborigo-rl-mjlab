import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { InstantAMPPolicy } from '../src/policy.js';

const root = new URL('../public/policy/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('latest.json', root), 'utf8'));
const golden = JSON.parse(await readFile(new URL('golden.json', root), 'utf8'));
const buffer = await readFile(new URL('latest.bin', root));
const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
const policy = new InstantAMPPolicy(manifest, arrayBuffer);
const alternateManifest = JSON.parse(await readFile(new URL('8550/latest.json', root), 'utf8'));
const alternateGolden = JSON.parse(await readFile(new URL('8550/golden.json', root), 'utf8'));
const alternateBuffer = await readFile(new URL('8550/latest.bin', root));
const alternateArrayBuffer = alternateBuffer.buffer.slice(alternateBuffer.byteOffset, alternateBuffer.byteOffset + alternateBuffer.byteLength);
const alternatePolicy = new InstantAMPPolicy(alternateManifest, alternateArrayBuffer);

function maxDelta(a, b) {
  assert.equal(a.length, b.length);
  let peak = 0;
  for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i] - b[i]));
  return peak;
}

test('latest policy is the selected native 12550-step averaged actor', () => {
  assert.equal(manifest.iteration, 12550);
  assert.equal(manifest.policy, 'avg');
  assert.equal(manifest.inputDim, 288);
  assert.equal(manifest.outputDim, 21);
  assert.ok(Math.abs(manifest.ode.dmax - 3.24) < 1e-7);
  assert.equal(manifest.ode.amax, 20);
  assert.deepEqual(policy.layers.map((layer) => [layer.input, layer.b.length]), [[288, 512], [512, 256], [256, 128], [128, 21]]);
  assert.ok(policy.layers[0].lnG);
  for (const layer of policy.layers.slice(1)) assert.equal(layer.lnG, undefined);
});

test('8550 comparison policy is retained and independently matches NumPy/JAX', () => {
  assert.equal(alternateManifest.iteration, 8550);
  assert.equal(alternateManifest.policy, 'avg');
  assert.notEqual(alternateManifest.byteLength, 0);
  for (let i = 0; i < alternateGolden.rawObs.length; i++) {
    const { raw, action } = alternatePolicy.infer(Float32Array.from(alternateGolden.rawObs[i]), Float32Array.from(alternateGolden.previousAction[i]));
    assert.ok(maxDelta(raw, alternateGolden.expectedRaw[i]) < 1e-5);
    assert.ok(maxDelta(action, alternateGolden.expectedIntegrated[i]) < 1e-5);
    assert.ok(maxDelta(raw, alternateGolden.jaxRaw[i]) < 1e-5);
    assert.ok(maxDelta(action, alternateGolden.jaxIntegrated[i]) < 1e-5);
  }
});

test('JavaScript MLP and ODE match exported NumPy golden cases', () => {
  let rawPeak = 0;
  let integratedPeak = 0;
  for (let i = 0; i < golden.rawObs.length; i++) {
    const { raw, action } = policy.infer(Float32Array.from(golden.rawObs[i]), Float32Array.from(golden.previousAction[i]));
    rawPeak = Math.max(rawPeak, maxDelta(raw, golden.expectedRaw[i]));
    integratedPeak = Math.max(integratedPeak, maxDelta(action, golden.expectedIntegrated[i]));
  }
  assert.ok(rawPeak < 1e-5, `raw max abs ${rawPeak}`);
  assert.ok(integratedPeak < 1e-5, `ODE max abs ${integratedPeak}`);
});

test('JavaScript actor stays aligned with actual JAX outputs', () => {
  let rawPeak = 0;
  let integratedPeak = 0;
  for (let i = 0; i < golden.rawObs.length; i++) {
    const { raw, action } = policy.infer(Float32Array.from(golden.rawObs[i]), Float32Array.from(golden.previousAction[i]));
    rawPeak = Math.max(rawPeak, maxDelta(raw, golden.jaxRaw[i]));
    integratedPeak = Math.max(integratedPeak, maxDelta(action, golden.jaxIntegrated[i]));
  }
  assert.ok(rawPeak < 1e-5, `JAX raw max abs ${rawPeak}`);
  assert.ok(integratedPeak < 1e-5, `JAX ODE max abs ${integratedPeak}`);
});
