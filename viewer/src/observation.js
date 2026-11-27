import * as THREE from 'three';

const WORLD_DOWN = new THREE.Vector3(0, 0, -1);
const clip = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
export const wrapAngle = (x) => Math.atan2(Math.sin(x), Math.cos(x));

export function rootYaw(qpos) {
  const w = qpos[3], x = qpos[4], y = qpos[5], z = qpos[6];
  return Math.atan2(2 * (x * y + w * z), 1 - 2 * (y * y + z * z)); // atan2(R[1,0], R[0,0])
}

function projectedGravity(qpos) {
  const inverse = new THREE.Quaternion(qpos[4], qpos[5], qpos[6], qpos[3]).invert(); // MuJoCo wxyz -> Three xyzw
  return WORLD_DOWN.clone().applyQuaternion(inverse);
}

export function actorCommand(command, yaw) {
  const wz = command.heading === null || command.heading === undefined
    ? command.wz
    : clip(0.5 * wrapAngle(command.heading - yaw), -0.5, 0.5);
  return [command.vx, command.vy, wz]; // The training commands are body/heading-frame targets.
}

export function observationFrame(qpos, qvel, lastAction, command, assets) {
  const yaw = rootYaw(qpos);
  const gravity = projectedGravity(qpos);
  const c = actorCommand(command, yaw);
  const frame = new Float32Array(72);
  let offset = 0;
  for (let i = 0; i < 3; i++) frame[offset++] = qvel[3 + i]; // Base-frame gyroscope.
  frame[offset++] = gravity.x; frame[offset++] = gravity.y; frame[offset++] = gravity.z; // -R[..., 2, :]
  for (const value of c) frame[offset++] = value;
  for (let i = 0; i < 21; i++) frame[offset++] = qpos[7 + i] - assets.defaultQ[i];
  for (let i = 0; i < 21; i++) frame[offset++] = qvel[6 + i]; // No qd scaling in env.obs_frame.
  for (let i = 0; i < 21; i++) frame[offset++] = lastAction[i];
  if (offset !== assets.observation.frameDim) throw new Error(`Observation frame ${offset} != ${assets.observation.frameDim}`);
  return frame;
}

export class ObservationHistory {
  constructor(assets) {
    this.assets = assets;
    this.data = new Float32Array(assets.observation.inputDim);
  }

  reset(qpos, qvel, lastAction, command) {
    const frame = observationFrame(qpos, qvel, lastAction, command, this.assets);
    for (let h = 0; h < this.assets.observation.history; h++) this.data.set(frame, h * 72);
    return this.data;
  }

  push(qpos, qvel, lastAction, command) {
    const frame = observationFrame(qpos, qvel, lastAction, command, this.assets);
    this.data.copyWithin(0, 72);
    this.data.set(frame, this.data.length - 72);
    return this.data;
  }

  updateLatestCommand(command, qpos) {
    const c = actorCommand(command, rootYaw(qpos));
    for (let h = 0; h < this.assets.observation.history; h++) {
      this.data.set(c, h * 72 + 6);
    }
  }
}

export function telemetry(qpos, qvel, command) {
  const yaw = rootYaw(qpos);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // World linear velocity -> root heading frame, exactly as roborigo_rl_jax.evaluate.
  const vx = c * qvel[0] + s * qvel[1];
  const vy = -s * qvel[0] + c * qvel[1];
  const target = actorCommand(command, yaw);
  return {
    time: 0,
    vx, vy, wz: qvel[5],
    targetVx: target[0], targetVy: target[1], targetWz: target[2],
    height: qpos[2],
    // Matches env.is_up: height > 0.6 * DEFAULT_HEIGHT / 0.78 and 1 - R[2,2] < 0.3.
    upright: qpos[2] > 0.6 * 0.3617 / 0.78 && 2 * (qpos[4] ** 2 + qpos[5] ** 2) < 0.3,
    velocityError: Math.hypot(vx - target[0], vy - target[1]),
    vxError: Math.abs(vx - target[0]),
    vyError: Math.abs(vy - target[1]),
    yawError: Math.abs(wrapAngle(qvel[5] - target[2])),
  };
}
