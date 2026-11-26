import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ActuatorMonitor } from '../src/actuator-monitor.js';

const assets = JSON.parse(await readFile(new URL('../public/robot/assets.json', import.meta.url), 'utf8'));
assert.equal(assets.velocityLimit.length, 21);
assets.joints.forEach((name, index) => assert.equal(assets.velocityLimit[index], name.includes('ankle') ? 12 : assets.ratedSpeed[index], name));

const monitor = new ActuatorMonitor({ joints: ['a', 'b'], effort: [10, 25], velocityLimit: [12, 24], physics: { timestep: 0.005, controlDt: 0.02 } });
const base = { qpos: [0, 0, 0.1, 0.2], qvel: [0, 0, 0, 0], appliedTorque: [0, 0], demandTorque: [0, 0], target: [0.1, 0.2] };
const jointQpos = [2, 3];
const jointDof = [2, 3];
monitor.record({ ...base, time: 0, qvel: [0, 0, 13, 0], demandTorque: [11, 0] }, jointQpos, jointDof, false);
let snapshot = monitor.snapshot();
assert.equal(snapshot.joints[0].speedOver, true);
assert.equal(snapshot.joints[0].demandOver, true);
assert.equal(snapshot.summary.overSteps.speed, 0, 'the initial keyframe is not a timed control step');
assert.equal(snapshot.samples, 0);

monitor.record({ ...base, time: 0.02, qvel: [0, 0, 0, 26], appliedTorque: [11, 5], demandTorque: [15, 5] }, jointQpos, jointDof);
snapshot = monitor.snapshot();
assert.equal(snapshot.joints[0].torqueOver, true);
assert.equal(snapshot.joints[1].speedOver, true);
assert.ok(Math.abs(snapshot.joints[1].rpm - 26 * 60 / (2 * Math.PI)) < 1e-12);
assert.equal(snapshot.joints[0].power, 0);
assert.deepEqual(snapshot.summary.overSteps, { torque: 1, speed: 1, demand: 1 });
assert.equal(snapshot.summary.peaks.torque.value, 11);
assert.equal(snapshot.summary.peaks.speed.value, 26);
assert.equal(snapshot.summary.peaks.speed.utilization, 26 / 24);

monitor.record({ ...base, time: 0.04 }, jointQpos, jointDof);
snapshot = monitor.snapshot();
assert.equal(snapshot.samples, 2);
assert.deepEqual(snapshot.summary.overSteps, { torque: 1, speed: 1, demand: 1 });
assert.equal(snapshot.summary.peaks.speed.value, 26, 'peaks persist after the joint returns to its limits');
assert.equal(snapshot.summary.current.speedOver, false);

monitor.reset();
snapshot = monitor.snapshot();
assert.equal(snapshot.samples, 0);
assert.equal(snapshot.summary.peaks.speed.value, 0);
assert.deepEqual(snapshot.summary.overSteps, { torque: 0, speed: 0, demand: 0 });
console.log('actuator monitor and URDF velocity-limit tests passed');
