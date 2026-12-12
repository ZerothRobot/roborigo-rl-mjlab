const DEFAULT_ID_HINT = /xbox|xinput|045e|microsoft|wireless controller/i;

export function pickGamepad(list, lastKey = null, idHint = DEFAULT_ID_HINT) {
  const pads = [];
  for (const pad of list || []) if (pad) pads.push(pad);
  if (!pads.length) return null;
  return pads.find((pad) => `${pad.index}|${pad.id}` === lastKey)
    || pads.find((pad) => pad.mapping === 'standard')
    || pads.find((pad) => idHint.test(pad.id || ''))
    || pads.find((pad) => (pad.axes?.length || 0) >= 2)
    || pads[0];
}

export function readStick(pad, index, deadZone = 0.14) {
  const value = pad?.axes?.[index];
  if (!Number.isFinite(value)) return 0;
  return Math.abs(value) < deadZone ? 0 : value;
}

export function gamepadKey(pad) {
  return pad ? `${pad.index}|${pad.id}` : null;
}

export function stickLayout(pad, override = null) {
  if (override === 'standard') return { leftX: 0, leftY: 1, rightX: 2, deadZone: 0.14, reason: 'override:standard' };
  if (override === 'directinput') return { leftX: 0, leftY: 1, rightX: 3, deadZone: 0.2, reason: 'override:directinput' };
  const axes = pad?.axes || [];
  if (pad?.mapping === 'standard') return { leftX: 0, leftY: 1, rightX: 2, deadZone: 0.14, reason: 'standard' };
  const triggerAtRest = axes.length >= 5 && Math.abs(axes[2] + 1) < 0.3 && Math.abs(axes[3] || 0) < 0.5;
  if (triggerAtRest) return { leftX: 0, leftY: 1, rightX: 3, deadZone: 0.2, reason: 'trigger-at-axis2' };
  return { leftX: 0, leftY: 1, rightX: 2, deadZone: 0.14, reason: axes.length ? 'default' : 'no-axes' };
}

export function describeGamepad(pad) {
  if (!pad) return null;
  const id = pad.id || '';
  if (/xbox|xinput|045e|microsoft/i.test(id)) return 'Xbox 手柄';
  if (/dualshock|dualsense|playstation|054c/i.test(id)) return 'PlayStation 手柄';
  if (/switch|joy-?con|pro controller|057e/i.test(id)) return 'Switch 手柄';
  return '手柄';
}
