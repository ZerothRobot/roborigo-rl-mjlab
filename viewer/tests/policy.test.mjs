import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { RoboRigoPolicy } from '../src/policy.js';

const root = new URL('../public/policy/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('latest.json', root), 'utf8'));
const golden = JSON.parse(await readFile(new URL('golden.json', root), 'utf8'));
const buffer = await readFile(new URL('latest.bin', root));
const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
const policy = new RoboRigoPolicy(manifest, arrayBuffer);

function maxDelta(a, b) {
  assert.equal(a.length, b.length);
  let peak = 0;
  for (let i = 0; i < a.length; i++) peak = Math.max(peak, Math.abs(a[i] - b[i]));
  return peak;
}

test('latest policy is the 12450-step averaged deployment baseline', () => {
  assert.equal(manifest.iteration, 12450);
  assert.equal(manifest.policy, 'avg');
  assert.equal(manifest.inputDim, 296);
  assert.equal(manifest.outputDim, 21);
  assert.ok(Math.abs(manifest.ode.dmax - 3.24) < 1e-7);
  assert.equal(manifest.ode.amax, 20);
  assert.deepEqual(policy.layers.map((layer) => [layer.input, layer.b.length]), [[296, 512], [512, 256], [256, 128], [128, 21]]);
  assert.ok(policy.layers[0].lnG);
  for (const layer of policy.layers.slice(1)) assert.equal(layer.lnG, undefined);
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
