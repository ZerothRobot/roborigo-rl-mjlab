import './style.css';
import { loadViewerAssets, RoboRigoSimulation } from './simulator.js';
import { RoboRigoScene } from './scene.js';
import { TelemetryChart } from './telemetry.js';
import { RoboRigoPolicy } from './policy.js';
import { ViewerControls } from './controls.js';
import { RobotDragController } from './robot-drag.js';
import { MotorPanel } from './motor-panel.js';

const $ = (id) => document.getElementById(id);
const BASE = import.meta.env.BASE_URL;
const assetUrl = (path) => `${BASE}robot/${path}`;
const POLICY_URLS = { latest: `${BASE}policy/latest.json`, 8550: `${BASE}policy/8550/latest.json` };
const COMMAND_RANGES = { vx: [-0.8, 0.8], vy: [-0.6, 0.6], wz: [-0.8, 0.8] };
const DEFAULT_NOTICE = '拖拽机器人施加冲量 · 拖动空白旋转视角 · 滚轮缩放';
const command = { vx: 0, vy: 0, wz: 0 };
const chart = new TelemetryChart($('telemetry-chart'));
let simulation;
let scene;
let policy;
let assets;
let controls;
let robotDrag;
let motorPanel;
let lastResetKind = 'walking';
let running = false;
let pausedByVisibility = false;
let accumulator = 0;
let previousFrame = 0;
let previousHud = 0;
let rateStarted = 0;
let rateSteps = 0;
let realtimeRate = 0;
let mode = 'walk';
let noticeTimer;

function setStatus(kind, text) {
  const pill = $('status-pill');
  pill.className = `status-pill ${kind}`;
  pill.querySelector('span').textContent = text;
}

function setNotice(text = DEFAULT_NOTICE) {
  clearTimeout(noticeTimer);
  $('interaction-notice').textContent = text;
  if (text !== DEFAULT_NOTICE) noticeTimer = setTimeout(() => setNotice(DEFAULT_NOTICE), 4500);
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

function updateCommand(next) {
  for (const key of ['vx', 'vy', 'wz']) {
    if (!Number.isFinite(next[key])) continue;
    const [min, max] = assets?.commandRanges?.[key] || COMMAND_RANGES[key];
    command[key] = Math.max(min, Math.min(max, next[key]));
  }
  simulation?.setCommand(command);
}

function syncModeTabs() {
  document.querySelectorAll('[data-mode]').forEach((button) => button.classList.toggle('active', button.dataset.mode === mode));
}

function setMode(next, reset = true) {
  mode = next;
  syncModeTabs();
  if (reset && simulation) resetSimulation(mode === 'getup' ? 'fallen' : 'walking');
}

function resetSimulation(kind, stateIndex = null) {
  if (!simulation) return;
  lastResetKind = kind;
  mode = kind === 'fallen' ? 'getup' : 'walk';
  syncModeTabs();
  robotDrag?.cancel();
  controls?.reset();
  const label = simulation.reset(kind, stateIndex);
  simulation.setCommand(command);
  motorPanel?.update(simulation.actuatorTelemetry());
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
  $('pause-button').textContent = running ? '暂停' : '继续';
  $('pause-button').setAttribute('aria-label', running ? '暂停' : '继续');
}

function updateHud(now) {
  const sample = simulation.telemetry();
  $('root-height').textContent = sample.height.toFixed(3);
  $('realtime-rate').textContent = realtimeRate.toFixed(2);
  $('contact-count').textContent = sample.contacts;
  $('sim-time').textContent = sample.time.toFixed(1);
  for (const axis of ['vx', 'vy', 'wz']) {
    const suffix = axis[0].toUpperCase() + axis.slice(1);
    $(`target-${axis}`).textContent = sample[`target${suffix}`].toFixed(3);
    $(`actual-${axis}`).textContent = sample[axis].toFixed(3);
  }
  $('vx-error').textContent = sample.vxError.toFixed(3);
  $('vy-error').textContent = sample.vyError.toFixed(3);
  $('yaw-error').textContent = sample.yawError.toFixed(3);
  chart.push(sample);
  controls?.updateUI();
  motorPanel?.update(simulation.actuatorTelemetry());
  const tracking = $('tracking-state');
  if (mode === 'getup') {
    tracking.textContent = sample.upright ? '已起身' : '恢复中';
    tracking.className = `tag ${sample.upright ? 'good' : 'warn'}`;
  } else if (Math.hypot(sample.targetVx, sample.targetVy) < 0.02 && Math.abs(sample.targetWz) < 0.02) {
    tracking.textContent = sample.upright ? '站立' : '低姿态';
    tracking.className = `tag ${sample.upright ? 'good' : 'warn'}`;
  } else {
    const trackingGood = sample.vxError < 0.2 && sample.vyError < 0.2 && sample.yawError < 0.25;
    tracking.textContent = trackingGood ? '追踪良好' : '误差偏大';
    tracking.className = `tag ${trackingGood ? 'good' : 'warn'}`;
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
  controls?.pollGamepad();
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
    } catch (error) { showError(error); }
  }
  scene.sync(simulation.data, command);
  scene.render();
  if (now - previousHud > 100) { updateHud(now); previousHud = now; }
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
    const next = await RoboRigoPolicy.load(POLICY_URLS[id]);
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
  controls = new ViewerControls({
    $, ranges: COMMAND_RANGES, onCommand: updateCommand,
    onResume: () => { if (simulation && !running) togglePause(); }, onNotice: setNotice,
  });
  controls.install();
  $('stand-button').addEventListener('click', () => controls.reset());
  document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
  $('pause-button').addEventListener('click', togglePause);
  $('reset-button').addEventListener('click', () => resetSimulation(mode === 'getup' ? 'fallen' : 'walking'));
  $('home-button').addEventListener('click', () => scene?.home(simulation.data));
  $('walking-reset').addEventListener('click', () => resetSimulation('walking'));
  $('standing-reset').addEventListener('click', () => resetSimulation('standing'));
  $('fallen-reset').addEventListener('click', () => resetSimulation('fallen'));
  $('push-button').addEventListener('click', () => simulation?.applyPush());
  $('motor-reset-peaks').addEventListener('click', () => {
    simulation?.clearActuatorPeaks();
    motorPanel?.update(simulation?.actuatorTelemetry());
  });
  $('show-collisions').addEventListener('change', (event) => scene?.showCollisions(event.target.checked));
  $('follow-camera').addEventListener('change', (event) => { if (scene) scene.follow = event.target.checked; });
  $('policy-select').addEventListener('change', (event) => selectPolicy(event.target.value));
  window.addEventListener('keydown', (event) => {
    const target = event.target;
    if (target?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName) || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); if (!event.repeat) togglePause(); }
    if (key === 'r') { event.preventDefault(); if (!event.repeat) resetSimulation(mode === 'getup' ? 'fallen' : 'walking'); }
  });
  document.addEventListener('visibilitychange', () => {
    previousFrame = performance.now();
    accumulator = 0;
    if (document.hidden) {
      if (running) { pausedByVisibility = true; togglePause(); }
    } else if (pausedByVisibility) {
      pausedByVisibility = false;
      togglePause();
    }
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
    motorPanel = new MotorPanel($, assets);
    motorPanel.update(simulation.actuatorTelemetry());
    scene = await RoboRigoScene.create($('viewport'), assets, simulation.model, assetUrl, (fraction, text) => progress(0.68 + fraction * 0.3, text));
    robotDrag = new RobotDragController(scene, simulation, setNotice);
    robotDrag.install();
    scene.home(simulation.data);
    scene.sync(simulation.data, command);
    scene.render();
    setNotice();
    window.__ROBORIGO__ = {
      simulation, scene, assets, command, controls, drag: robotDrag,
      get policy() { return policy; },
      selectPolicy,
      reset: resetSimulation,
      setCommand: updateCommand,
      actuatorTelemetry: () => simulation.actuatorTelemetry(),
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
  } catch (error) { showError(error); }
}

start();
