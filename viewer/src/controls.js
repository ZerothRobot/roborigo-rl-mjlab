import { describeGamepad, gamepadKey, pickGamepad, readStick, stickLayout } from './gamepad.js';

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const SUPPORTED_KEYS = new Set(['q', 'w', 'e', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);

export function keyboardAxis(keys, index) {
  if (index === 0) {
    if (keys.has('w') || keys.has('arrowup')) return 1;
    if (keys.has('s') || keys.has('arrowdown')) return -1;
  } else if (index === 1) {
    if (keys.has('a') || keys.has('arrowleft')) return 1;
    if (keys.has('d') || keys.has('arrowright')) return -1;
  } else {
    if (keys.has('q')) return 1;
    if (keys.has('e')) return -1;
  }
  return null;
}

export function manualCommand({ keys, joystick, gamepadConnected, commandSpeed, ranges }) {
  const result = {};
  ['vx', 'vy', 'wz'].forEach((key, index) => {
    const keyboard = keyboardAxis(keys, index);
    let axis = keyboard;
    if (axis === null) {
      if (gamepadConnected) axis = index === 0 ? -joystick.left.y : index === 1 ? -joystick.left.x : -joystick.right.x;
      else if (index === 0) axis = -joystick.left.y;
      else if (index === 1) axis = -joystick.left.x;
      else axis = -joystick.right.x;
    }
    const [min, max] = ranges[key];
    const value = clamp(axis * commandSpeed[index], min, max);
    result[key] = Object.is(value, -0) ? 0 : value;
  });
  return result;
}

function isTyping(target) {
  return target?.isContentEditable || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT'
    || (target?.tagName === 'INPUT' && !['button', 'checkbox', 'radio'].includes(target.type));
}

export class ViewerControls {
  constructor({ $, ranges, onCommand, onResume, onNotice }) {
    this.$ = $;
    this.ranges = ranges;
    this.onCommand = onCommand;
    this.onResume = onResume;
    this.onNotice = onNotice;
    this.commandSpeed = [0.4, 0.3, 0.5];
    this.keyboardKeys = new Set();
    this.joystick = { left: { x: 0, y: 0 }, right: { x: 0, y: 0 } };
    this.gamepadConnected = false;
    this.gamepadActing = false;
    this.gamepadLabel = null;
    this.lastGamepadKey = null;
    this.gamepadMissingSince = 0;
    this.resolvedLayout = null;
    this.resolvedLayoutKey = null;
    this.hiddenPoller = null;
  }

  install() {
    this.installJoystick('left-joystick', 'left');
    this.installJoystick('right-joystick', 'right');
    [['command-speed-vx', 0], ['command-speed-vy', 1], ['command-speed-wz', 2]].forEach(([id, index]) => {
      const input = this.$(id);
      const range = this.ranges[['vx', 'vy', 'wz'][index]];
      input.max = String(Math.max(Math.abs(range[0]), Math.abs(range[1])));
      input.value = String(this.commandSpeed[index]);
      input.addEventListener('input', () => {
        this.commandSpeed[index] = Number(input.value);
        this.recompute();
      });
      input.addEventListener('pointerup', () => input.blur());
    });
    window.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;
      const key = event.key.toLowerCase();
      if (!SUPPORTED_KEYS.has(key)) return;
      this.keyboardKeys.add(key);
      event.preventDefault();
      this.onResume();
      this.recompute();
    });
    window.addEventListener('keyup', (event) => {
      const key = event.key.toLowerCase();
      if (!SUPPORTED_KEYS.has(key)) return;
      this.keyboardKeys.delete(key);
      event.preventDefault();
      this.recompute();
    });
    window.addEventListener('blur', () => {
      if (!this.keyboardKeys.size) return;
      this.keyboardKeys.clear();
      this.recompute();
    });
    window.addEventListener('gamepadconnected', () => { this.gamepadMissingSince = 0; this.pollGamepad(); });
    window.addEventListener('gamepaddisconnected', () => this.pollGamepad());
    window.addEventListener('focus', () => this.rescanGamepad());
    window.addEventListener('pageshow', () => this.rescanGamepad());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (!this.hiddenPoller) this.hiddenPoller = setInterval(() => this.pollGamepad({ silent: true }), 500);
      } else this.rescanGamepad();
    });
    this.updateUI();
  }

  inputAxis(index) {
    const keyboard = keyboardAxis(this.keyboardKeys, index);
    if (keyboard !== null) return keyboard;
    if (this.gamepadConnected) return index === 0 ? -this.joystick.left.y : index === 1 ? -this.joystick.left.x : -this.joystick.right.x;
    if (index === 0) return -this.joystick.left.y;
    if (index === 1) return -this.joystick.left.x;
    return -this.joystick.right.x;
  }

  recompute() {
    const next = manualCommand({
      keys: this.keyboardKeys, joystick: this.joystick, gamepadConnected: this.gamepadConnected,
      commandSpeed: this.commandSpeed, ranges: this.ranges,
    });
    this.onCommand(next);
    this.updateUI();
  }

  reset() {
    this.keyboardKeys.clear();
    this.resetJoysticks();
    this.recompute();
  }

  resetJoysticks() {
    for (const stick of Object.values(this.joystick)) { stick.x = 0; stick.y = 0; }
    this.syncJoystickVisuals();
  }

  installJoystick(id, stickKey) {
    const mount = this.$(id);
    const base = mount.querySelector('.joystick-base');
    const knob = mount.querySelector('.joystick-knob');
    let pointerId = null;
    const setPosition = (event) => {
      const bounds = base.getBoundingClientRect();
      const radius = Math.max(1, bounds.width / 2 - knob.offsetWidth / 2 - 3);
      let x = event.clientX - (bounds.left + bounds.width / 2);
      let y = event.clientY - (bounds.top + bounds.height / 2);
      const length = Math.hypot(x, y);
      if (length > radius) { x = x / length * radius; y = y / length * radius; }
      if (Math.hypot(x, y) < radius * 0.12) { x = 0; y = 0; }
      const state = this.joystick[stickKey];
      state.x = x / radius; state.y = y / radius;
      this.recompute();
    };
    const release = (event) => {
      if (pointerId !== event.pointerId) return;
      pointerId = null;
      this.joystick[stickKey].x = 0; this.joystick[stickKey].y = 0;
      if (mount.hasPointerCapture(event.pointerId)) mount.releasePointerCapture(event.pointerId);
      this.recompute();
    };
    base.addEventListener('pointerdown', (event) => {
      if (pointerId !== null) return;
      pointerId = event.pointerId;
      mount.setPointerCapture(pointerId);
      setPosition(event);
      event.preventDefault();
    });
    mount.addEventListener('pointermove', (event) => {
      if (pointerId !== event.pointerId) return;
      setPosition(event);
      event.preventDefault();
    });
    mount.addEventListener('pointerup', release);
    mount.addEventListener('pointercancel', release);
  }

  joystickPosition(stickKey) {
    const state = this.joystick[stickKey];
    if (stickKey === 'left') {
      const vx = keyboardAxis(this.keyboardKeys, 0);
      const vy = keyboardAxis(this.keyboardKeys, 1);
      return { x: vy === null ? state.x : -vy, y: vx === null ? state.y : -vx };
    }
    const yaw = keyboardAxis(this.keyboardKeys, 2);
    return { x: yaw === null ? state.x : -yaw, y: state.y };
  }

  renderJoystick(stickKey) {
    const mount = this.$(stickKey === 'left' ? 'left-joystick' : 'right-joystick');
    const base = mount.querySelector('.joystick-base');
    const knob = mount.querySelector('.joystick-knob');
    const { x, y } = this.joystickPosition(stickKey);
    mount.classList.toggle('is-active', Math.hypot(x, y) > 0.05);
    const radius = Math.max(1, base.getBoundingClientRect().width / 2 - knob.offsetWidth / 2 - 3);
    knob.style.left = `calc(50% + ${x * radius}px)`;
    knob.style.top = `calc(50% + ${y * radius}px)`;
  }

  syncJoystickVisuals() { this.renderJoystick('left'); this.renderJoystick('right'); }

  updateUI() {
    const keyboardActive = this.keyboardKeys.size > 0;
    const joystickActive = Object.values(this.joystick).some((stick) => Math.abs(stick.x) > 0.001 || Math.abs(stick.y) > 0.001);
    this.$('control-source').textContent = keyboardActive ? '键盘 · 满幅'
      : this.gamepadConnected ? `${this.gamepadLabel || '手柄'} · ${this.gamepadActing ? '摇杆中' : '已连接'}`
        : joystickActive ? '虚拟摇杆 · 线性' : '待命';
    ['vx', 'vy', 'wz'].forEach((key, index) => {
      this.$(`command-speed-${key}-value`).textContent = `${this.commandSpeed[index].toFixed(2)} ${key === 'wz' ? 'rad/s' : 'm/s'}`;
    });
    const command = manualCommand({ keys: this.keyboardKeys, joystick: this.joystick, gamepadConnected: this.gamepadConnected, commandSpeed: this.commandSpeed, ranges: this.ranges });
    this.$('left-joystick-value').textContent = `vx ${command.vx.toFixed(2)} · vy ${command.vy.toFixed(2)}`;
    this.$('right-joystick-value').textContent = `ω ${command.wz.toFixed(2)}`;
    this.syncJoystickVisuals();
  }

  pollGamepad({ silent = false } = {}) {
    const pad = pickGamepad(navigator.getGamepads?.() || [], this.lastGamepadKey);
    const now = performance.now();
    if (!pad) {
      if (!this.gamepadMissingSince) this.gamepadMissingSince = now;
      if (this.gamepadConnected && now - this.gamepadMissingSince > 1200) {
        this.gamepadConnected = false;
        this.gamepadActing = false;
        this.resetJoysticks();
        this.recompute();
        if (!silent && !document.hidden) this.onNotice('手柄已断开，指令已归零。');
      }
      return;
    }
    this.gamepadMissingSince = 0;
    const key = gamepadKey(pad);
    this.lastGamepadKey = key;
    if (!this.gamepadConnected) {
      this.gamepadConnected = true;
      if (!silent && !document.hidden) this.onNotice('手柄已连接：左摇杆移动，右摇杆转身；键盘优先。');
    }
    if (key !== this.resolvedLayoutKey || !this.resolvedLayout) {
      this.resolvedLayout = stickLayout(pad, globalThis.simulatorGamepadLayout || null);
      this.resolvedLayoutKey = key;
    }
    const layout = this.resolvedLayout;
    this.joystick.left.x = readStick(pad, layout.leftX, layout.deadZone);
    this.joystick.left.y = readStick(pad, layout.leftY, layout.deadZone);
    this.joystick.right.x = readStick(pad, layout.rightX, layout.deadZone);
    this.gamepadLabel = describeGamepad(pad);
    this.gamepadActing = Math.abs(this.joystick.left.x) > 0.02 || Math.abs(this.joystick.left.y) > 0.02
      || Math.abs(this.joystick.right.x) > 0.02 || (pad.buttons || []).some((button) => button?.pressed);
    this.recompute();
  }

  rescanGamepad() {
    if (this.hiddenPoller) { clearInterval(this.hiddenPoller); this.hiddenPoller = null; }
    this.gamepadMissingSince = 0;
    this.pollGamepad();
  }

  info() {
    return {
      connected: this.gamepadConnected, label: this.gamepadLabel, acting: this.gamepadActing,
      layout: this.resolvedLayout, keys: [...this.keyboardKeys], joystick: this.joystick,
      commandSpeed: [...this.commandSpeed], hiddenPolling: Boolean(this.hiddenPoller),
    };
  }
}
