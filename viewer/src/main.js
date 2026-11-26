import './style.css';
import { loadViewerAssets, RoboRigoSimulation } from './simulator.js';
import { RoboRigoScene } from './scene.js';
import { TelemetryChart } from './telemetry.js';
import { InstantAMPPolicy } from './policy.js';

const $ = (id) => document.getElementById(id);
const BASE = import.meta.env.BASE_URL;
const assetUrl = (path) => `${BASE}robot/${path}`;
const POLICY_URLS = {
  latest: `${BASE}policy/latest.json`,
  8550: `${BASE}policy/8550/latest.json`,
};
const command = { vx: 0.35, vy: 0, wz: 0 };
const chart = new TelemetryChart($('telemetry-chart'));
let simulation;
let scene;
let policy;
let assets;
let lastResetKind = 'walking';
let running = false;
let accumulator = 0;
let previousFrame = 0;
let previousHud = 0;
let rateStarted = 0;
let rateSteps = 0;
let realtimeRate = 0;
let mode = 'walk';

function setStatus(kind, text) {
  const pill = $('status-pill');
  pill.className = `status-pill ${kind}`;
  pill.querySelector('span').textContent = text;
}

function progress(fraction, text) {
  $('loading-progress').style.width = `${Math.round(fraction * 100)}%`;
  $('loading-detail').textContent = text;
}

function showError(error) {
  console.error(error);
  running = false;
  setStatus('error', '启动失败');
  $('loading-overlay').classList.add('hidden');
  $('error-overlay').classList.remove('hidden');
  $('error-detail').textContent = error?.stack || String(error);
  window.__VIEWER_ERROR__ = String(error?.stack || error);
}

function updateCommand(next, writeInputs = true) {
  Object.assign(command, next);
  command.vx = Math.max(-0.5, Math.min(0.8, command.vx));
  command.vy = Math.max(-0.3, Math.min(0.3, command.vy));
  command.wz = Math.max(-0.5, Math.min(0.5, command.wz));
  if (writeInputs) {
    for (const key of ['vx', 'vy', 'wz']) $(key).value = command[key];
  }
  $('vx-value').innerHTML = `${command.vx.toFixed(2)} <small>m/s</small>`;
  $('vy-value').innerHTML = `${command.vy.toFixed(2)} <small>m/s</small>`;
  $('wz-value').innerHTML = `${command.wz.toFixed(2)} <small>rad/s</small>`;
  simulation?.setCommand(command);
}

function setMode(next, reset = true) {
  mode = next;
  document.querySelectorAll('[data-mode]').forEach((button) => button.classList.toggle('active', button.dataset.mode === mode));
  if (mode === 'getup') updateCommand({ vx: 0, vy: 0, wz: 0 });
  if (reset && simulation) resetSimulation(mode === 'getup' ? 'fallen' : 'walking');
}

function resetSimulation(kind) {
  if (!simulation) return;
  lastResetKind = kind;
  const label = simulation.reset(kind);
  if (kind === 'fallen') setMode('getup', false);
  simulation.setCommand(command);
  accumulator = 0;
  chart.clear();
  scene?.home(simulation.data);
  $('tracking-state').textContent = kind === 'fallen' ? '恢复中' : '已复位';
  $('tracking-state').className = `tag ${kind === 'fallen' ? 'warn' : 'neutral'}`;
  $('footer-physics').textContent = `MuJoCo 3.16 · ${label}`;
}

function togglePause() {
  if (!simulation) return;
  running = !running;
  accumulator = 0;
  previousFrame = performance.now();
  rateStarted = previousFrame;
  rateSteps = 0;
  setStatus(running ? '' : 'paused', running ? '实时仿真' : '已暂停');
  $('pause-button').setAttribute('aria-label', running ? '暂停' : '继续');
  $('pause-button').innerHTML = running
    ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'
    : '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>';
}

function updateHud(now) {
  const sample = simulation.telemetry();
  $('root-height').textContent = sample.height.toFixed(3);
  $('realtime-rate').textContent = realtimeRate.toFixed(2);
  $('contact-count').textContent = sample.contacts;
  $('sim-time').textContent = sample.time.toFixed(1);
  $('velocity-error').textContent = sample.velocityError.toFixed(3);
  $('yaw-error').textContent = sample.yawError.toFixed(3);
  chart.push(sample);
  const tracking = $('tracking-state');
  if (mode === 'getup') {
    tracking.textContent = sample.upright ? '已起身' : '恢复中';
    tracking.className = `tag ${sample.upright ? 'good' : 'warn'}`;
  } else if (sample.targetSpeed < 0.02 && Math.abs(command.wz) < 0.02) {
    tracking.textContent = sample.upright ? '站立' : '低姿态';
    tracking.className = `tag ${sample.upright ? 'good' : 'warn'}`;
  } else {
    tracking.textContent = sample.velocityError < 0.2 ? '追踪良好' : '误差偏大';
    tracking.className = `tag ${sample.velocityError < 0.2 ? 'good' : 'warn'}`;
  }
  if (now - rateStarted >= 700) {
    realtimeRate = rateSteps * 0.02 * 1000 / (now - rateStarted);
    rateStarted = now;
    rateSteps = 0;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!simulation || !scene) return;
  const elapsed = previousFrame ? Math.min((now - previousFrame) / 1000, 0.12) : 0;
  previousFrame = now;
  if (running) {
    accumulator += elapsed;
    let steps = 0;
    try {
      while (accumulator >= 0.02 && steps < 5) {
        simulation.policyStep();
        accumulator -= 0.02;
        rateSteps++;
        steps++;
      }
      if (steps === 5) accumulator = 0;
    } catch (error) {
      showError(error);
    }
  }
  scene.sync(simulation.data, command);
  scene.render();
  if (now - previousHud > 100) {
    updateHud(now);
    previousHud = now;
  }
}

function showPolicy(next) {
  $('policy-name').textContent = next.manifest.label;
  $('policy-iteration').textContent = `ITER ${next.manifest.iteration}`;
  $('policy-select').value = next.manifest.iteration === 8550 ? '8550' : 'latest';
}

async function selectPolicy(id) {
  if (!simulation || !POLICY_URLS[id]) return;
  const picker = $('policy-select');
  const resume = running;
  if (running) togglePause();
  picker.disabled = true;
  try {
    const next = await InstantAMPPolicy.load(POLICY_URLS[id]);
    policy = next;
    simulation.policy = next;
    showPolicy(next);
    resetSimulation(lastResetKind);
    setStatus('paused', `已切换 ${next.manifest.iteration}`);
  } catch (error) {
    console.error(error);
    showPolicy(policy);
    setStatus('error', '策略加载失败');
  } finally {
    picker.disabled = false;
    accumulator = 0;
    if (resume && !running) togglePause();
  }
  return policy.manifest.iteration;
}

function bindControls() {
  for (const key of ['vx', 'vy', 'wz']) {
    $(key).addEventListener('input', () => updateCommand({ [key]: Number($(key).value) }, false));
  }
  $('stand-button').addEventListener('click', () => updateCommand({ vx: 0, vy: 0, wz: 0 }));
  const presets = {
    walk: { vx: 0.4, vy: 0, wz: 0 }, back: { vx: -0.3, vy: 0, wz: 0 },
    left: { vx: 0, vy: 0.25, wz: 0 }, turn: { vx: 0, vy: 0, wz: 0.4 },
  };
  document.querySelectorAll('[data-preset]').forEach((button) => button.addEventListener('click', () => updateCommand(presets[button.dataset.preset])));
  document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
  $('pause-button').addEventListener('click', togglePause);
  $('reset-button').addEventListener('click', () => resetSimulation(mode === 'getup' ? 'fallen' : 'walking'));
  $('home-button').addEventListener('click', () => scene?.home(simulation.data));
  $('walking-reset').addEventListener('click', () => { setMode('walk', false); resetSimulation('walking'); });
  $('standing-reset').addEventListener('click', () => { setMode('walk', false); resetSimulation('standing'); });
  $('fallen-reset').addEventListener('click', () => resetSimulation('fallen'));
  $('push-button').addEventListener('click', () => simulation?.applyPush());
  $('show-collisions').addEventListener('change', (event) => scene?.showCollisions(event.target.checked));
  $('follow-camera').addEventListener('change', (event) => { if (scene) scene.follow = event.target.checked; });
  $('policy-select').addEventListener('change', (event) => selectPolicy(event.target.value));

  const joystick = $('joystick');
  const knob = $('joystick-knob');
  let dragging = false;
  const moveJoystick = (event) => {
    if (!dragging) return;
    const rect = joystick.getBoundingClientRect();
    const radius = rect.width * 0.36;
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    if (length > radius) { dx *= radius / length; dy *= radius / length; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    updateCommand({ vx: -dy / radius * 0.8, vy: -dx / radius * 0.3 });
  };
  joystick.addEventListener('pointerdown', (event) => {
    dragging = true;
    joystick.setPointerCapture(event.pointerId);
    moveJoystick(event);
  });
  joystick.addEventListener('pointermove', moveJoystick);
  joystick.addEventListener('pointerup', () => { dragging = false; });
  joystick.addEventListener('pointercancel', () => { dragging = false; });
  joystick.addEventListener('dblclick', () => {
    knob.style.transform = '';
    updateCommand({ vx: 0, vy: 0 });
  });

  window.addEventListener('keydown', (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); if (!event.repeat) togglePause(); return; }
    if (key === 'r') { if (!event.repeat) resetSimulation(mode === 'getup' ? 'fallen' : 'walking'); return; }
    const increments = {
      w: { vx: 0.05 }, s: { vx: -0.05 }, a: { vy: 0.05 }, d: { vy: -0.05 }, q: { wz: 0.05 }, e: { wz: -0.05 },
    };
    if (increments[key]) {
      event.preventDefault();
      const [axis, delta] = Object.entries(increments[key])[0];
      updateCommand({ [axis]: command[axis] + delta });
    }
  });
  document.addEventListener('visibilitychange', () => {
    previousFrame = performance.now();
    accumulator = 0;
  });
}

async function start() {
  bindControls();
  updateCommand(command);
  chart.draw();
  try {
    progress(0.03, '读取最新导出策略与原生资产清单…');
    const loaded = await loadViewerAssets(BASE);
    assets = loaded.assets;
    policy = loaded.policy;
    showPolicy(policy);
    $('policy-select').disabled = false;
    simulation = await RoboRigoSimulation.create(assets, policy, assetUrl, (fraction, text) => progress(0.05 + fraction * 0.62, text));
    simulation.setCommand(command);
    scene = await RoboRigoScene.create($('viewport'), assets, simulation.model, assetUrl, (fraction, text) => progress(0.68 + fraction * 0.3, text));
    scene.home(simulation.data);
    scene.sync(simulation.data, command);
    scene.render();
    window.__ROBORIGO__ = {
      simulation, scene, assets, command,
      get policy() { return policy; },
      selectPolicy,
      reset: resetSimulation,
      setCommand: updateCommand,
      pause: () => { if (running) togglePause(); },
      resume: () => { if (!running) togglePause(); },
      get running() { return running; },
    };
    window.__VIEWER_READY__ = true;
    progress(1, '原生仿真已就绪');
    setStatus('', '实时仿真');
    running = true;
    previousFrame = performance.now();
    rateStarted = previousFrame;
    setTimeout(() => $('loading-overlay').classList.add('done'), 180);
    requestAnimationFrame(frame);
  } catch (error) {
    showError(error);
  }
}

start();
