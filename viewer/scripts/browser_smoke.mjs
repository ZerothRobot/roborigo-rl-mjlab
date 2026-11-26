import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const viewerRoot = fileURLToPath(new URL('../', import.meta.url));
const tmpRoot = path.join(viewerRoot, '.tmp');
const actuatorReportPath = path.join(viewerRoot, 'reports', 'actuator-fallen-12550.json');
const motorScreenshotPath = path.join(tmpRoot, 'actuator-panel.png');
await mkdir(tmpRoot, { recursive: true });
await mkdir(path.dirname(actuatorReportPath), { recursive: true });
const chrome = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean).find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('Chrome/Edge not found; set CHROME_PATH to a browser executable.');

const portServer = net.createServer();
await new Promise((resolve) => portServer.listen(0, '127.0.0.1', resolve));
const debugPort = portServer.address().port;
await new Promise((resolve) => portServer.close(resolve));
const profile = await mkdtemp(path.join(tmpRoot, 'chrome-'));
const browser = spawn(chrome, [
  '--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--window-size=1500,1000', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });
let browserExited = false;
let browserExit = null;
let browserDiagnostics = '';
browser.stdout.on('data', (chunk) => { browserDiagnostics += chunk.toString(); });
browser.stderr.on('data', (chunk) => { browserDiagnostics += chunk.toString(); });
browser.once('exit', (code, signal) => { browserExited = true; browserExit = { code, signal }; });

let socket;
const pending = new Map();
const runtimeErrors = [];
let nextId = 1;
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result?.value;
}

const reportPath = path.join(tmpRoot, 'browser-smoke.json');
const screenshotPath = path.join(tmpRoot, 'viewer-smoke.png');
const url = process.env.VIEWER_URL || 'http://127.0.0.1:32643/';
let report;
try {
  let targets;
  for (let i = 0; i < 300; i++) {
    if (browserExited) throw new Error(`Headless browser exited before CDP became ready: ${JSON.stringify(browserExit)}\n${browserDiagnostics}`);
    try {
      targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      break;
    } catch { await delay(100); }
  }
  if (!targets) throw new Error(`Timed out waiting for the browser debugging endpoint.\n${browserDiagnostics}`);
  const target = targets.find((item) => item.type === 'page');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const request = pending.get(message.id);
      if (!request) return;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(JSON.stringify(message.error)));
      else request.resolve(message.result || {});
    } else if (message.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      runtimeErrors.push(message.params.args.map((arg) => arg.value || arg.description || '').join(' '));
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url });
  let ready = false;
  for (let i = 0; i < 240; i++) {
    const state = await evaluate('window.__VIEWER_READY__ === true ? "ready" : (window.__VIEWER_ERROR__ || "loading")');
    if (state === 'ready') { ready = true; break; }
    if (state !== 'loading') throw new Error(`Viewer initialization failed: ${state}`);
    await delay(250);
  }
  assert.ok(ready, 'Timed out waiting for MuJoCo, policy, and STL initialization.');

  const metrics = await evaluate(`(async () => {
    const app = window.__ROBORIGO__;
    app.pause();
    const results = [];
    const cases = [
      { kind: 'standing', steps: 200, command: { vx: 0.4, vy: 0, wz: 0 } },
      { kind: 'walking', steps: 200, command: { vx: 0.35, vy: 0.1, wz: 0.2 } },
      { kind: 'fallen', steps: 250, command: { vx: 0, vy: 0, wz: 0 } },
    ];
    for (const item of cases) {
      app.reset(item.kind);
      app.setCommand(item.command);
      app.pause();
      const initialPosition = [app.simulation.data.qpos[0], app.simulation.data.qpos[1], app.simulation.data.qpos[2]];
      const initial = app.simulation.telemetry();
      const started = performance.now();
      for (let i = 0; i < item.steps; i++) app.simulation.policyStep();
      const elapsedMs = performance.now() - started;
      const final = app.simulation.telemetry();
      const p = app.simulation.data.qpos;
      results.push({
        kind: item.kind, steps: item.steps, initial, final,
        finite: [...app.simulation.data.qpos, ...app.simulation.data.qvel].every(Number.isFinite),
        distance: Math.hypot(p[0] - initialPosition[0], p[1] - initialPosition[1]),
        policyStepsPerSecond: item.steps * 1000 / elapsedMs,
      });
    }
    app.reset('standing');
    app.setCommand({ vx: 0.35, vy: 0, wz: 0 });
    app.simulation.applyPush();
    for (let i = 0; i < 100; i++) app.simulation.policyStep();
    const push = app.simulation.telemetry();
    const collisionToggle = document.getElementById('show-collisions');
    collisionToggle.checked = true;
    collisionToggle.dispatchEvent(new Event('change', { bubbles: true }));
    const collisionVisible = app.scene.nodes.filter((node) => node.collision).every((node) => node.mesh.visible);
    collisionToggle.checked = false;
    collisionToggle.dispatchEvent(new Event('change', { bubbles: true }));
    const policySwitches = [];
    await app.selectPolicy('8550');
    app.pause();
    for (let i = 0; i < 50; i++) app.simulation.policyStep();
    policySwitches.push({ iteration: app.policy.manifest.iteration, telemetry: app.simulation.telemetry(), finite: [...app.simulation.data.qpos].every(Number.isFinite) });
    await app.selectPolicy('latest');
    app.pause();
    policySwitches.push({ iteration: app.policy.manifest.iteration, telemetry: app.simulation.telemetry(), finite: [...app.simulation.data.qpos].every(Number.isFinite) });
    app.reset('standing');
    app.setCommand({ vx: 0.35, vy: 0, wz: 0 });
    for (let i = 0; i < 50; i++) app.simulation.policyStep();
    app.scene.sync(app.simulation.data, app.command);
    app.scene.render();
    return {
      results, push, collisionVisible, policySwitches,
      checkpoint: app.policy.manifest.iteration,
      visualNodes: app.scene.nodes.filter((node) => !node.collision).length,
      collisionNodes: app.scene.nodes.filter((node) => node.collision).length,
      renderedTriangles: app.scene.renderer.info.render.triangles,
      canvas: [app.scene.renderer.domElement.width, app.scene.renderer.domElement.height],
    };
  })()`);

  assert.equal(metrics.visualNodes, 22);
  assert.equal(metrics.collisionNodes, 22);
  assert.ok(metrics.collisionVisible);
  assert.deepEqual(metrics.policySwitches.map((item) => item.iteration), [8550, 12550]);
  assert.ok(metrics.policySwitches.every((item) => item.finite));
  assert.ok(metrics.renderedTriangles > 0);
  assert.ok(metrics.canvas[0] > 0 && metrics.canvas[1] > 0);
  for (const result of metrics.results) {
    assert.ok(result.finite, `${result.kind}: non-finite MuJoCo state`);
    assert.ok(Math.abs(result.final.time - result.steps * 0.02) < 1e-6, `${result.kind}: incorrect simulated time`);
    assert.ok(result.policyStepsPerSecond > 0);
  }
  const mouse = (type, x, y, extra = {}) => send('Input.dispatchMouseEvent', { type, x, y, ...extra });
  const key = (type, value, code, windowsVirtualKeyCode) => send('Input.dispatchKeyEvent', { type, key: value, code, windowsVirtualKeyCode });
  const readCommand = () => evaluate(`(() => { const app = window.__ROBORIGO__; return { command: [app.command.vx, app.command.vy, app.command.wz], source: document.getElementById('control-source').textContent }; })()`);

  for (const [value, code, vk] of [['w', 'KeyW', 87], ['a', 'KeyA', 65], ['q', 'KeyQ', 81]]) await key('keyDown', value, code, vk);
  const keyboard = await evaluate(`(() => {
    const app = window.__ROBORIGO__;
    return { command: [app.command.vx, app.command.vy, app.command.wz], source: document.getElementById('control-source').textContent,
      running: app.running, leftActive: document.getElementById('left-joystick').classList.contains('is-active'),
      rightActive: document.getElementById('right-joystick').classList.contains('is-active') };
  })()`);
  assert.ok(Math.abs(keyboard.command[0] - 0.4) < 1e-6 && Math.abs(keyboard.command[1] - 0.3) < 1e-6 && Math.abs(keyboard.command[2] - 0.5) < 1e-6, `held keyboard command mismatch: ${JSON.stringify(keyboard)}`);
  assert.equal(keyboard.source, '键盘 · 满幅');
  assert.ok(keyboard.running && keyboard.leftActive && keyboard.rightActive, 'keyboard must resume, update OSD and reflect on both sticks');
  for (const [value, code, vk] of [['q', 'KeyQ', 81], ['a', 'KeyA', 65], ['w', 'KeyW', 87]]) await key('keyUp', value, code, vk);
  const keyboardReleased = await evaluate(`(() => { const app = window.__ROBORIGO__; app.pause(); return { command: [app.command.vx, app.command.vy, app.command.wz], source: document.getElementById('control-source').textContent }; })()`);
  assert.ok(keyboardReleased.command.every((value) => value === 0), `keyup must zero command: ${keyboardReleased.command}`);

  const stickPoint = async (id) => evaluate(`(() => {
    const rect = document.querySelector('#${id} .joystick-base').getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, radius: rect.width / 2 };
  })()`);
  const left = await stickPoint('left-joystick');
  await mouse('mousePressed', left.x, left.y, { button: 'left', buttons: 1, clickCount: 1 });
  await mouse('mouseMoved', left.x, left.y - left.radius * 0.7, { button: 'left', buttons: 1 });
  const leftStick = await readCommand();
  assert.ok(leftStick.command[0] > 0.2 && leftStick.source === '虚拟摇杆 · 线性', `left stick must drive vx: ${JSON.stringify(leftStick)}`);
  await mouse('mouseReleased', left.x, left.y - left.radius * 0.7, { button: 'left', buttons: 0, clickCount: 1 });
  const leftStickReleased = await readCommand();
  assert.ok(leftStickReleased.command.every((value) => value === 0), 'left stick release must zero the command');
  const right = await stickPoint('right-joystick');
  await mouse('mousePressed', right.x, right.y, { button: 'left', buttons: 1, clickCount: 1 });
  await mouse('mouseMoved', right.x - right.radius * 0.7, right.y, { button: 'left', buttons: 1 });
  const rightStick = await readCommand();
  assert.ok(rightStick.command[2] > 0.2, `right stick must drive yaw: ${JSON.stringify(rightStick)}`);
  await mouse('mouseReleased', right.x - right.radius * 0.7, right.y, { button: 'left', buttons: 0, clickCount: 1 });

  const dragTarget = await evaluate(`(() => {
    const app = window.__ROBORIGO__;
    app.pause(); app.reset('standing'); app.scene.sync(app.simulation.data, app.command); app.scene.render();
    const mesh = app.scene.nodes.find((node) => !node.collision && node.mesh.name.includes('base'))?.mesh || app.scene.nodes.find((node) => !node.collision).mesh;
    const projected = mesh.position.clone().project(app.scene.camera);
    const rect = app.scene.renderer.domElement.getBoundingClientRect();
    return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2,
      qpos: Array.from(app.simulation.data.qpos.slice(0, 7)), qvel: Array.from(app.simulation.data.qvel.slice(0, 3)) };
  })()`);
  await mouse('mousePressed', dragTarget.x, dragTarget.y, { button: 'left', buttons: 1, clickCount: 1 });
  await mouse('mouseMoved', dragTarget.x + 90, dragTarget.y - 25, { button: 'left', buttons: 1 });
  const dragDuring = await evaluate(`(() => { const app = window.__ROBORIGO__; return { active: app.drag.active, arrow: app.drag.arrow.visible,
    vectorLength: app.drag.vector.length(), orbitEnabled: app.scene.controls.enabled }; })()`);
  assert.ok(dragDuring.active && dragDuring.arrow && dragDuring.vectorLength > 0.05 && !dragDuring.orbitEnabled, `robot drag preview failed: ${JSON.stringify(dragDuring)}`);
  await mouse('mouseReleased', dragTarget.x + 90, dragTarget.y - 25, { button: 'left', buttons: 0, clickCount: 1 });
  const dragAfter = await evaluate(`(() => { const app = window.__ROBORIGO__; return { active: app.drag.active, arrow: app.drag.arrow.visible,
    orbitEnabled: app.scene.controls.enabled, qpos: Array.from(app.simulation.data.qpos.slice(0, 7)),
    qvel: Array.from(app.simulation.data.qvel.slice(0, 3)), impulse: app.drag.lastImpulse.toArray() }; })()`);
  assert.ok(!dragAfter.active && !dragAfter.arrow && dragAfter.orbitEnabled, 'drag release must restore camera and hide arrow');
  assert.deepEqual(dragAfter.qpos, dragTarget.qpos, 'drag must not teleport the robot root');
  assert.ok(Math.hypot(...dragAfter.impulse) > 0.05, 'drag release must apply a nonzero impulse');
  for (let axis = 0; axis < 3; axis += 1) assert.ok(Math.abs(dragAfter.qvel[axis] - (dragTarget.qvel[axis] + dragAfter.impulse[axis])) < 1e-6, `qvel impulse mismatch on axis ${axis}`);
  metrics.interactions = { keyboard, keyboardReleased, leftStick, leftStickReleased, rightStick, dragDuring, dragAfter };
  const actuatorRun = await evaluate(`(() => {
    const app = window.__ROBORIGO__;
    app.pause();
    const episodes = [];
    let forceError = 0;
    for (let index = 0; index < app.assets.starts.fallen.length; index++) {
      app.reset('fallen', index);
      app.setCommand({ vx: 0, vy: 0, wz: 0 });
      const initial = app.actuatorTelemetry();
      const initialRoot = app.simulation.telemetry();
      app.simulation.clearActuatorPeaks(false);
      for (let step = 0; step < 400; step++) app.simulation.policyStep();
      const final = app.actuatorTelemetry();
      const finalRoot = app.simulation.telemetry();
      for (let joint = 0; joint < app.assets.joints.length; joint++) {
        forceError = Math.max(forceError, Math.abs(
          app.simulation.data.qfrc_actuator[app.simulation.jointDof[joint]]
          - app.simulation.data.actuator_force[app.simulation.actuators[joint]]
        ));
      }
      episodes.push({ index, label: app.simulation.startLabel, initialRoot, initial, finalRoot, final });
    }
    return { episodes, forceError, rowCount: document.querySelectorAll('#motor-table-body tr').length,
      policy: { label: app.policy.manifest.label, iteration: app.policy.manifest.iteration },
      limitSources: app.assets.limitSources };
  })()`);
  assert.equal(actuatorRun.episodes.length, 8, 'all eight fallen initial states must be evaluated');
  assert.equal(actuatorRun.rowCount, 21, 'the motor panel must expose all 21 joints');
  assert.ok(actuatorRun.forceError < 1e-6, `qfrc_actuator / actuator_force mismatch ${actuatorRun.forceError}`);
  for (const episode of actuatorRun.episodes) {
    assert.equal(episode.final.samples, 1600, `missing physics samples for fallen start ${episode.index}`);
    assert.ok(episode.final.joints.every((joint) => ['peakTorque', 'peakDemandTorque', 'peakSpeed', 'peakPower'].every((key) => Number.isFinite(joint[key]))),
      `non-finite actuator metric in fallen start ${episode.index}`);
  }
  const peakAcross = (field, limitField) => {
    let best = null;
    for (const episode of actuatorRun.episodes) {
      for (const joint of episode.final.joints) {
        if (!best || joint[field] > best.value) best = {
          value: joint[field], time: joint[`${field}Time`], joint: joint.name,
          startIndex: episode.index, startLabel: episode.label,
          limit: joint[limitField], utilization: joint[field] / joint[limitField],
        };
      }
    }
    return best;
  };
  const utilizationAcross = (field, limitField) => {
    let best = null;
    for (const episode of actuatorRun.episodes) {
      for (const joint of episode.final.joints) {
        const utilization = joint[field] / joint[limitField];
        if (!best || utilization > best.utilization) best = {
          value: joint[field], time: joint[`${field}Time`], joint: joint.name,
          startIndex: episode.index, startLabel: episode.label,
          limit: joint[limitField], utilization,
        };
      }
    }
    return best;
  };
  const aggregate = {
    torque: peakAcross('peakTorque', 'effortLimit'),
    demandTorque: peakAcross('peakDemandTorque', 'effortLimit'),
    speed: peakAcross('peakSpeed', 'velocityLimit'),
    torqueUtilization: utilizationAcross('peakTorque', 'effortLimit'),
    demandTorqueUtilization: utilizationAcross('peakDemandTorque', 'effortLimit'),
    speedUtilization: utilizationAcross('peakSpeed', 'velocityLimit'),
    episodesWithTorqueOver: actuatorRun.episodes.filter((episode) => episode.final.summary.overSteps.torque > 0).map((episode) => episode.index),
    episodesWithSpeedOver: actuatorRun.episodes.filter((episode) => episode.final.summary.overSteps.speed > 0).map((episode) => episode.index),
    episodesWithDemandOver: actuatorRun.episodes.filter((episode) => episode.final.summary.overSteps.demand > 0).map((episode) => episode.index),
    totalOverSteps: actuatorRun.episodes.reduce((sum, episode) => ({
      torque: sum.torque + episode.final.summary.overSteps.torque,
      speed: sum.speed + episode.final.summary.overSteps.speed,
      demand: sum.demand + episode.final.summary.overSteps.demand,
    }), { torque: 0, speed: 0, demand: 0 }),
    totalOverSeconds: actuatorRun.episodes.reduce((sum, episode) => ({
      torque: sum.torque + episode.final.summary.overSeconds.torque,
      speed: sum.speed + episode.final.summary.overSeconds.speed,
      demand: sum.demand + episode.final.summary.overSeconds.demand,
    }), { torque: 0, speed: 0, demand: 0 }),
  };
  const actuatorReport = {
    ok: true,
    generatedAt: new Date().toISOString(),
    policy: actuatorRun.policy,
    protocol: { starts: 8, policyStepsPerStart: 400, physicsSubstepsPerStart: 1600,
      controlDt: 0.02, physicsTimestep: 0.005, durationSecondsPerStart: 8,
      initialStateHandling: 'The t=0 keyframe is saved separately; peaks are cleared before the 8 s controlled recovery.' },
    definitions: {
      torque: 'MuJoCo qfrc_actuator at each joint DOF; output-shaft generalized torque in N m.',
      demandTorque: 'Unclipped kp * (target - q) - kd * qd at the same physics substep, in N m.',
      speed: 'Absolute MuJoCo joint qvel in rad/s; rpm is also exposed in the viewer API.',
      overSteps: 'Number of 5 ms physics substeps with at least one joint beyond its threshold.',
    },
    limitSources: actuatorRun.limitSources,
    qfrcVersusActuatorForceMaxError: actuatorRun.forceError,
    aggregate,
    episodes: actuatorRun.episodes,
  };
  await writeFile(actuatorReportPath, `${JSON.stringify(actuatorReport, null, 2)}\n`);
  metrics.actuatorFallen = {
    aggregate,
    episodes: actuatorRun.episodes.map((episode) => ({
      index: episode.index, label: episode.label,
      rootHeight: episode.finalRoot.height, upright: episode.finalRoot.upright,
      initialPeaks: episode.initial.summary.peaks,
      peaks: episode.final.summary.peaks,
      overSteps: episode.final.summary.overSteps, overSeconds: episode.final.summary.overSeconds,
    })),
    report: actuatorReportPath,
  };
  await delay(180);
  await evaluate(`(() => { const app = window.__ROBORIGO__; app.scene.sync(app.simulation.data, app.command); app.scene.render();
    const panel = document.querySelector('.control-panel'); const section = document.querySelector('.motor-section');
    panel.scrollTop = section.offsetTop - panel.offsetTop; })()`);
  const motorScreenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(motorScreenshotPath, Buffer.from(motorScreenshot.data, 'base64'));
  await evaluate(`(() => { document.querySelector('.control-panel').scrollTop = 0; const app = window.__ROBORIGO__;
    app.reset('standing'); for (let i = 0; i < 50; i++) app.simulation.policyStep(); app.scene.sync(app.simulation.data, app.command); app.scene.render(); })()`);
  const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(screenshotPath, Buffer.from(screenshot.data, 'base64'));
  report = { ok: runtimeErrors.length === 0, url, ...metrics, runtimeErrors, screenshot: screenshotPath, motorScreenshot: motorScreenshotPath };
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  assert.deepEqual(runtimeErrors, [], 'Browser console/runtime errors were reported.');
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  report = { ok: false, url, error: error.stack || String(error), runtimeErrors };
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  console.error(error);
  process.exitCode = 1;
} finally {
  try {
    if (socket?.readyState === WebSocket.OPEN) await send('Browser.close');
  } catch { /* The browser can close the socket before acknowledging Browser.close. */ }
  try { socket?.close(); } catch { /* already closed */ }
  await delay(300);
  if (!browserExited) browser.kill();
}
