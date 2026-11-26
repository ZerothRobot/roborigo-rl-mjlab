import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { keyboardAxis, manualCommand } from '../src/controls.js';
import { pickGamepad, readStick, stickLayout } from '../src/gamepad.js';
import { computeDragVector, DRAG_IMPULSE_SCALE, DRAG_MAX_LENGTH } from '../src/robot-drag.js';

const ranges = { vx: [-0.5, 0.8], vy: [-0.3, 0.3], wz: [-0.5, 0.5] };
const neutral = () => ({ left: { x: 0, y: 0 }, right: { x: 0, y: 0 } });

test('keyboard is a held-key full-scale command with reference key mapping', () => {
  const command = manualCommand({ keys: new Set(['w', 'a', 'q']), joystick: neutral(), gamepadConnected: false, commandSpeed: [0.4, 0.3, 0.5], ranges });
  assert.deepEqual(command, { vx: 0.4, vy: 0.3, wz: 0.5 });
  assert.equal(keyboardAxis(new Set(['arrowup']), 0), 1);
  assert.equal(keyboardAxis(new Set(['arrowdown']), 0), -1);
  assert.equal(keyboardAxis(new Set(['arrowleft']), 1), 1);
  assert.equal(keyboardAxis(new Set(['arrowright']), 1), -1);
  assert.equal(keyboardAxis(new Set(['e']), 2), -1);
});

test('manual commands retain the locked asymmetric RoboRigo training ranges', () => {
  const forward = manualCommand({ keys: new Set(['w']), joystick: neutral(), gamepadConnected: false, commandSpeed: [4, 0.3, 0.5], ranges });
  const backward = manualCommand({ keys: new Set(['s']), joystick: neutral(), gamepadConnected: false, commandSpeed: [4, 0.3, 0.5], ranges });
  const left = manualCommand({ keys: new Set(['a']), joystick: neutral(), gamepadConnected: false, commandSpeed: [0.4, 4, 0.5], ranges });
  assert.equal(forward.vx, 0.8);
  assert.equal(backward.vx, -0.5);
  assert.equal(left.vy, 0.3);
});

test('virtual sticks are linear, keyboard overrides them, and release returns to neutral', () => {
  const joystick = { left: { x: -0.5, y: -0.4 }, right: { x: -0.25, y: 0 } };
  const analog = manualCommand({ keys: new Set(), joystick, gamepadConnected: false, commandSpeed: [1, 0.3, 0.5], ranges });
  assert.ok(Math.abs(analog.vx - 0.4) < 1e-12);
  assert.ok(Math.abs(analog.vy - 0.15) < 1e-12);
  assert.ok(Math.abs(analog.wz - 0.125) < 1e-12);
  const overridden = manualCommand({ keys: new Set(['d']), joystick, gamepadConnected: false, commandSpeed: [1, 0.3, 0.5], ranges });
  assert.equal(overridden.vy, -0.3);
  assert.equal(manualCommand({ keys: new Set(), joystick: neutral(), gamepadConnected: false, commandSpeed: [1, 0.3, 0.5], ranges }).vx, 0);
});

test('gamepad selection, deadzone and DirectInput right-stick layout match the reference', () => {
  const pads = [null, { index: 2, id: 'generic', mapping: '', axes: [0, 0] }, { index: 4, id: 'Xbox Controller', mapping: 'standard', axes: [0, 0, 0, 0] }];
  const pad = pickGamepad(pads);
  assert.equal(pad.index, 4);
  assert.equal(readStick({ axes: [0.1] }, 0, 0.14), 0);
  assert.equal(readStick({ axes: [0.4] }, 0, 0.14), 0.4);
  assert.equal(stickLayout(pad).rightX, 2);
  assert.equal(stickLayout({ mapping: '', axes: [0, 0, -1, 0, 0, 1] }).rightX, 3);
});

test('robot drag is a clamped world-space impulse, not a qpos teleport', () => {
  const vector = computeDragVector(new THREE.Vector3(), new THREE.Vector3(3, 4, 0));
  assert.ok(Math.abs(vector.length() - DRAG_MAX_LENGTH) < 1e-12);
  assert.ok(Math.abs(vector.x - 0.69) < 1e-12);
  assert.ok(Math.abs(vector.y - 0.92) < 1e-12);
  assert.ok(Math.abs(vector.length() * DRAG_IMPULSE_SCALE - 5.52) < 1e-12);
  const short = computeDragVector(new THREE.Vector3(), new THREE.Vector3(0.1, 0, 0.2));
  assert.ok(Math.abs(short.length() - Math.sqrt(0.05)) < 1e-12);
});
