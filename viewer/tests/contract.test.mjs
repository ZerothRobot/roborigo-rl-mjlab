import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { observationFrame, ObservationHistory, actorCommand, telemetry } from '../src/observation.js';

const robotRoot = new URL('../public/robot/', import.meta.url);
const assets = JSON.parse(await readFile(new URL('assets.json', robotRoot), 'utf8'));
const policy = JSON.parse(await readFile(new URL('../public/policy/latest.json', import.meta.url), 'utf8'));

test('scene retains exactly 22 native visual and 22 native collision meshes', async () => {
  assert.equal(assets.visuals.length, 22);
  assert.equal(assets.collisions.length, 22);
  const paths = new Set([...assets.visuals, ...assets.collisions].map((g) => g.mesh));
  assert.equal(paths.size, 22);
  assert.equal(Object.keys(assets.meshSha256).length, 22);
  for (const path of paths) {
    const bytes = await readFile(new URL(path, robotRoot));
    const name = path.split('/').at(-1);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), assets.meshSha256[name]);
  }
  assert.ok(assets.collisions.every((g) => g.name.endsWith('_collision')));
  assert.ok(assets.visuals.every((g) => g.name.endsWith('_visual_0')));
});

test('policy and physics share the exact joint and actuator contract', () => {
  assert.deepEqual(policy.joints, assets.joints);
  for (const key of ['defaultQ', 'actionScale', 'kp', 'kd', 'effort', 'frictionStatic', 'frictionDynamic']) {
    assert.deepEqual(policy[key], assets[key], key);
  }
  assert.deepEqual(assets.commandRanges, {
    vx: [-0.8, 0.8].map(Math.fround),
    vy: [-0.6, 0.6].map(Math.fround),
    wz: [-0.8, 0.8].map(Math.fround),
  });
  assert.equal(assets.physics.timestep, 0.005);
  assert.equal(assets.physics.decimation, 4);
  assert.equal(assets.starts.walking.length, 376);
  assert.equal(assets.starts.fallen.length, 8);
});

test('74-D observation exactly follows gyro, gravity, command, gait phase, q, qd and last action', () => {
  const start = assets.starts.standing;
  const qpos = Float64Array.from(start.qpos);
  const qvel = Float64Array.from(start.qvel);
  qvel[3] = 0.11; qvel[4] = -0.12; qvel[5] = 0.13;
  qvel[6] = 0.71; qvel[26] = -0.72;
  const lastAction = Float32Array.from({ length: 21 }, (_, i) => i / 100);
  const command = { vx: 0.4, vy: -0.1, wz: 0.2, heading: null };
  const frame = observationFrame(qpos, qvel, lastAction, command, assets);
  assert.equal(frame.length, 74);
  assert.deepEqual([...frame.slice(0, 9)], [0.11, -0.12, 0.13, 0, 0, -1, 0.4, -0.1, 0.2].map(Math.fround));
  assert.deepEqual([...frame.slice(9, 11)], [0, 1]);
  for (let i = 0; i < 21; i++) {
    assert.equal(frame[11 + i], Math.fround(start.qpos[7 + i] - assets.defaultQ[i]));
    assert.equal(frame[32 + i], Math.fround(qvel[6 + i]));
    assert.equal(frame[53 + i], lastAction[i]);
  }
  assert.equal(frame[32], Math.fround(0.71));
  assert.equal(frame[52], Math.fround(-0.72));
  const history = new ObservationHistory(assets);
  const first = history.reset(qpos, qvel, lastAction, command).slice();
  const secondCommand = { ...command, vx: -0.2 };
  const updated = history.push(qpos, qvel, lastAction, secondCommand);
  assert.deepEqual([...updated.slice(0, 222)], [...first.slice(74, 296)]);
  assert.equal(updated.at(-68), Math.fround(-0.2));
});

test('74-D gait observation uses the full command norm and recovering gate', () => {
  const gaitAssets = {
    ...assets,
    observation: {
      ...assets.observation,
      inputDim: 296,
      frameDim: 74,
      history: 4,
      layout: ['gyro_3', 'projected_gravity_3', 'body_command_3', 'gait_phase_2', 'q_minus_default_21', 'qd_21', 'last_action_21'],
      gait: { period: 0.6 },
    },
  };
  const qpos = Float64Array.from(assets.starts.standing.qpos);
  const qvel = Float64Array.from(assets.starts.standing.qvel);
  const action = new Float32Array(21);
  const active = observationFrame(qpos, qvel, action, { vx: 0.1, vy: 0, wz: 0, heading: null }, gaitAssets, 0, false);
  assert.equal(active.length, 74);
  assert.equal(active[9], 0);
  assert.equal(active[10], 1);
  const belowThreshold = observationFrame(qpos, qvel, action, { vx: 0.06, vy: 0, wz: 0.06, heading: null }, gaitAssets, 0, false);
  assert.deepEqual([...belowThreshold.slice(9, 11)], [0, 0]);
  const recovering = observationFrame(qpos, qvel, action, { vx: 0.4, vy: 0, wz: 0, heading: null }, gaitAssets, 0, true);
  assert.deepEqual([...recovering.slice(9, 11)], [0, 0]);
  const history = new ObservationHistory(gaitAssets);
  assert.equal(history.reset(qpos, qvel, action, { vx: 0.1, vy: 0, wz: 0, heading: null }).length, 296);
});

test('body-frame commands, heading control and world-to-heading telemetry agree with training', () => {
  const command = { vx: 0.4, vy: 0.1, wz: 0, heading: null };
  assert.deepEqual(actorCommand(command, Math.PI / 2), [0.4, 0.1, 0]);
  assert.deepEqual(actorCommand({ ...command, heading: Math.PI / 2 }, 0), [0.4, 0.1, 0.5]);
  const qpos = Float64Array.from(assets.starts.standing.qpos);
  qpos[3] = Math.cos(Math.PI / 4); qpos[6] = Math.sin(Math.PI / 4);
  const qvel = new Float64Array(27);
  qvel[0] = 0.4; qvel[1] = 0.1;
  const bodyTarget = { vx: 0.1, vy: -0.4, wz: 0, heading: null };
  const sample = telemetry(qpos, qvel, bodyTarget);
  assert.ok(Math.abs(sample.vx - 0.1) < 1e-12);
  assert.ok(Math.abs(sample.vy + 0.4) < 1e-12);
  assert.ok(sample.velocityError < 1e-12);
  assert.equal(sample.targetVx, 0.1);
  assert.equal(sample.targetVy, -0.4);
  assert.ok(sample.vxError < 1e-12 && sample.vyError < 1e-12 && sample.yawError < 1e-12);
  assert.equal(sample.upright, true);
  qpos[2] = 0.28;
  assert.equal(telemetry(qpos, qvel, bodyTarget).upright, false);
  qpos[2] = 0.1;
  assert.equal(telemetry(qpos, qvel, bodyTarget).upright, false);
});
