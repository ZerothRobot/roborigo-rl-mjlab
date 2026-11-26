import loadMujoco from '@mujoco/mujoco';
import mujocoWasmUrl from '@mujoco/mujoco/mujoco.wasm?url';
import { InstantAMPPolicy } from './policy.js';
import { ObservationHistory, observationFrame, telemetry } from './observation.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

async function fetchBytes(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

export class RoboRigoSimulation {
  constructor(mujoco, model, data, vfs, assets, policy) {
    this.mujoco = mujoco;
    this.model = model;
    this.data = data;
    this.vfs = vfs;
    this.assets = assets;
    this.policy = policy;
    this.history = new ObservationHistory(assets);
    this.previousAction = new Float32Array(assets.joints.length);
    this.target = new Float32Array(assets.joints.length);
    this.command = { vx: 0.35, vy: 0, wz: 0, heading: null };
    this.time = 0;
    this.steps = 0;
    this.mode = 'walk';
    this.jointQpos = assets.joints.map((name) => model.jnt(`${name}_joint`).qposadr);
    this.jointDof = assets.joints.map((name) => model.jnt(`${name}_joint`).dofadr);
    this.actuators = assets.joints.map((name) => model.actuator(name).id);
    for (let i = 0; i < assets.joints.length; i++) {
      if (this.jointQpos[i] !== 7 + i || this.jointDof[i] !== 6 + i) {
        throw new Error(`Joint order mismatch at ${assets.joints[i]}: qpos ${this.jointQpos[i]}, dof ${this.jointDof[i]}`);
      }
    }
    if (model.nq !== 7 + assets.joints.length || model.nv !== 6 + assets.joints.length || model.nu !== assets.joints.length) {
      throw new Error(`Unexpected MuJoCo dimensions nq=${model.nq}, nv=${model.nv}, nu=${model.nu}`);
    }
  }

  static async create(assets, policy, assetUrl, onProgress = () => {}) {
    onProgress(0.08, '初始化 MuJoCo 3.16 WASM…');
    const mujoco = await loadMujoco({ locateFile: () => mujocoWasmUrl });
    const vfs = new mujoco.MjVFS();
    const meshPaths = [...new Set([...assets.visuals, ...assets.collisions].map((geom) => geom.mesh))];
    let loaded = 0;
    const meshBuffers = await Promise.all(meshPaths.map(async (path) => {
      const bytes = await fetchBytes(assetUrl(path));
      loaded++;
      onProgress(0.1 + 0.55 * loaded / meshPaths.length, `载入原生 STL ${loaded} / ${meshPaths.length}`);
      return { path, bytes };
    }));
    for (const { path, bytes } of meshBuffers) vfs.addBuffer(path, bytes);
    onProgress(0.7, '编译原生视觉与碰撞模型…');
    const sceneResponse = await fetch(assetUrl(assets.scene));
    if (!sceneResponse.ok) throw new Error(`scene.xml: HTTP ${sceneResponse.status}`);
    const xml = await sceneResponse.text();
    let model;
    try {
      model = mujoco.MjModel.from_xml_string(xml, vfs);
    } catch (error) {
      vfs.delete();
      throw error;
    }
    const data = new mujoco.MjData(model);
    onProgress(0.84, '验证关节、执行器和观测契约…');
    const simulation = new RoboRigoSimulation(mujoco, model, data, vfs, assets, policy);
    simulation.reset('walking');
    onProgress(0.94, '预热首次策略推理…');
    simulation.policy.forward(simulation.history.data);
    onProgress(1, '原生仿真已就绪');
    return simulation;
  }

  randomStart(kind) {
    const entries = this.assets.starts[kind];
    return entries[Math.floor(Math.random() * entries.length)];
  }

  reset(kind = 'walking') {
    const start = kind === 'standing' ? this.assets.starts.standing : this.randomStart(kind);
    if (!start) throw new Error(`Unknown reset kind ${kind}`);
    this.data.qpos.set(start.qpos);
    this.data.qvel.set(start.qvel);
    this.data.ctrl.fill(0);
    if (this.data.qacc_warmstart) this.data.qacc_warmstart.fill(0);
    this.mujoco.mj_forward(this.model, this.data);
    this.previousAction.fill(0);
    this.target.set(this.assets.defaultQ);
    this.time = 0;
    this.steps = 0;
    this.mode = kind === 'fallen' ? 'getup' : 'walk';
    if (this.mode === 'getup') this.command = { vx: 0, vy: 0, wz: 0, heading: null };
    this.history.reset(this.data.qpos, this.data.qvel, this.previousAction, this.command);
    return start.label;
  }

  setCommand(command) {
    this.command = { vx: command.vx, vy: command.vy, wz: command.wz, heading: null };
    // Command ticks happen before the newest observation in training. Reflect UI changes immediately.
    const frame = observationFrame(this.data.qpos, this.data.qvel, this.previousAction, this.command, this.assets);
    this.history.data.set(frame, this.history.data.length - frame.length);
  }

  actuatorControl(joint) {
    const q = this.data.qpos[this.jointQpos[joint]];
    const qd = this.data.qvel[this.jointDof[joint]];
    const kp = this.assets.kp[joint];
    const kd = this.assets.kd[joint];
    const effort = this.assets.effort[joint];
    let tau = clamp(kp * (this.target[joint] - q) - kd * qd, -effort, effort);
    tau -= this.assets.frictionStatic[joint] * Math.tanh(qd / this.assets.frictionVelocity)
      + this.assets.frictionDynamic[joint] * qd;
    return q + (tau + kd * qd) / kp;
  }

  policyStep() {
    const { action } = this.policy.infer(this.history.data, this.previousAction);
    this.previousAction.set(action);
    for (let i = 0; i < this.target.length; i++) {
      this.target[i] = this.assets.defaultQ[i] + this.assets.actionScale[i] * action[i];
    }
    for (let substep = 0; substep < this.assets.physics.decimation; substep++) {
      for (let i = 0; i < this.actuators.length; i++) this.data.ctrl[this.actuators[i]] = this.actuatorControl(i);
      this.mujoco.mj_step(this.model, this.data);
    }
    this.time += this.assets.physics.controlDt;
    this.steps++;
    this.history.push(this.data.qpos, this.data.qvel, this.previousAction, this.command);
    for (let i = 0; i < this.data.qpos.length; i++) {
      if (!Number.isFinite(this.data.qpos[i])) throw new Error(`Non-finite qpos[${i}] after ${this.steps} policy steps`);
    }
    return this.telemetry();
  }

  applyPush() {
    this.data.qvel[0] = 2 * Math.random() - 1;
    this.data.qvel[1] = 2 * Math.random() - 1;
  }

  telemetry() {
    return { ...telemetry(this.data.qpos, this.data.qvel, this.command), contacts: this.data.ncon, time: this.time };
  }
}

export async function loadViewerAssets(base) {
  const [assetsResponse, policy] = await Promise.all([
    fetch(`${base}robot/assets.json`),
    InstantAMPPolicy.load(`${base}policy/latest.json`),
  ]);
  if (!assetsResponse.ok) throw new Error(`assets.json: HTTP ${assetsResponse.status}`);
  const assets = await assetsResponse.json();
  return { assets, policy };
}
