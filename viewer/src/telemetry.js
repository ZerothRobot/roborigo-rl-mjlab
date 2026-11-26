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
    this.samples.push({ actual: sample.speed, target: sample.targetSpeed });
    if (this.samples.length > this.capacity) this.samples.shift();
    this.draw();
  }

  draw() {
    const ctx = this.context;
    const { width, height } = this.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#0b131a';
    ctx.fillRect(0, 0, width, height);
    const pad = { left: 10, right: 10, top: 12, bottom: 10 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const peak = Math.max(0.9, ...this.samples.flatMap((s) => [s.actual, s.target])) * 1.12;
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#1d2b34';
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + plotH * i / 4;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const x = pad.left + plotW * i / 5;
      ctx.beginPath(); ctx.moveTo(x, pad.top); ctx.lineTo(x, height - pad.bottom); ctx.stroke();
    }
    const drawLine = (key, color) => {
      if (!this.samples.length) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      this.samples.forEach((sample, i) => {
        const x = pad.left + plotW * i / Math.max(1, this.capacity - 1);
        const y = pad.top + plotH * (1 - sample[key] / peak);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    };
    drawLine('target', '#6b98c6');
    drawLine('actual', '#69e0c2');
  }
}
