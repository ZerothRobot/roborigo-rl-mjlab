const CHANNELS = [
  { actual: 'vx', target: 'targetVx', label: 'vx', unit: 'm/s', floor: 0.5 },
  { actual: 'vy', target: 'targetVy', label: 'vy', unit: 'm/s', floor: 0.5 },
  { actual: 'wz', target: 'targetWz', label: 'yaw', unit: 'rad/s', floor: 0.8 },
];

export class TelemetryChart {
  constructor(canvas, capacity = 100) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.capacity = capacity;
    this.samples = [];
  }

  clear() {
    this.samples.length = 0;
    this.draw();
  }

  push(sample) {
    this.samples.push({
      vx: sample.vx, vy: sample.vy, wz: sample.wz,
      targetVx: sample.targetVx, targetVy: sample.targetVy, targetWz: sample.targetWz,
    });
    if (this.samples.length > this.capacity) this.samples.shift();
    this.draw();
  }

  draw() {
    const ctx = this.context;
    const { width, height } = this.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0b131a';
    ctx.fillRect(0, 0, width, height);
    const pad = { left: 62, right: 12, top: 8, bottom: 8 };
    const plotW = width - pad.left - pad.right;
    const laneH = (height - pad.top - pad.bottom) / CHANNELS.length;

    const drawLine = (channel, key, color, centerY, peak, dashed) => {
      if (!this.samples.length) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.setLineDash(dashed ? [7, 5] : []);
      ctx.beginPath();
      this.samples.forEach((sample, i) => {
        const x = pad.left + plotW * i / Math.max(1, this.capacity - 1);
        const y = centerY - laneH * 0.39 * sample[key] / peak;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    CHANNELS.forEach((channel, index) => {
      const laneTop = pad.top + index * laneH;
      const centerY = laneTop + laneH / 2;
      const peak = Math.max(channel.floor, ...this.samples.flatMap((sample) => [
        Math.abs(sample[channel.actual]), Math.abs(sample[channel.target]),
      ])) * 1.12;

      ctx.lineWidth = 1;
      for (const fraction of [-1, -0.5, 0, 0.5, 1]) {
        const y = centerY - laneH * 0.39 * fraction;
        ctx.strokeStyle = fraction === 0 ? '#344852' : '#1d2b34';
        ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
      }
      for (let i = 0; i <= 5; i++) {
        const x = pad.left + plotW * i / 5;
        ctx.strokeStyle = '#17252d';
        ctx.beginPath(); ctx.moveTo(x, laneTop + 5); ctx.lineTo(x, laneTop + laneH - 5); ctx.stroke();
      }
      ctx.fillStyle = '#82939c';
      ctx.font = '18px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(channel.label, 6, laneTop + 27);
      ctx.fillStyle = '#526771';
      ctx.font = '13px sans-serif';
      ctx.fillText(channel.unit, 6, laneTop + 46);
      ctx.textAlign = 'right';
      ctx.fillText(`±${peak.toFixed(2)}`, width - 16, laneTop + 17);

      drawLine(channel, channel.target, '#6b98c6', centerY, peak, true);
      drawLine(channel, channel.actual, '#69e0c2', centerY, peak, false);
    });
  }
}
