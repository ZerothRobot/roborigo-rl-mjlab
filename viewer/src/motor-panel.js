const shortName = (name) => name
  .replace('left_', 'L ').replace('right_', 'R ')
  .replaceAll('_', ' ').replace('thigh', 'thigh').replace('ankle', 'ankle');

const signed = (value, digits = 2) => `${value >= 0 ? '+' : ''}${value.toFixed(digits)}`;

export class MotorPanel {
  constructor($, assets) {
    this.$ = $;
    this.selected = 0;
    const picker = $('motor-joint-select');
    for (let i = 0; i < assets.joints.length; i++) {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = `${String(i + 1).padStart(2, '0')} · ${assets.joints[i]}`;
      picker.append(option);
    }
    picker.addEventListener('change', () => { this.selected = Number(picker.value); this.update(this.lastSnapshot); });
    this.rows = assets.joints.map((name, index) => {
      const row = document.createElement('tr');
      row.title = name;
      const cells = Array.from({ length: 4 }, () => document.createElement('td'));
      cells[0].textContent = shortName(name);
      row.append(...cells);
      row.addEventListener('click', () => {
        this.selected = index;
        picker.value = String(index);
        this.update(this.lastSnapshot);
      });
      $('motor-table-body').append(row);
      return { row, cells };
    });
  }

  update(snapshot) {
    if (!snapshot) return;
    this.lastSnapshot = snapshot;
    const { summary, joints } = snapshot;
    for (let i = 0; i < joints.length; i++) {
      const joint = joints[i];
      const { row, cells } = this.rows[i];
      row.className = joint.torqueOver || joint.speedOver ? 'over' : joint.demandOver ? 'demand-over' : '';
      cells[1].textContent = `${signed(joint.velocity, 1)} / ${joint.velocityLimit}`;
      cells[2].textContent = `${signed(joint.torque, 1)} / ${joint.effortLimit}`;
      const state = joint.speedOver ? '超速' : joint.torqueOver ? '扭矩超' : joint.demandOver ? '需求饱和'
        : joint.overSpeedSteps ? '曾超速' : joint.overTorqueSteps ? '曾扭矩超' : joint.overDemandSteps ? '曾饱和' : '正常';
      cells[3].textContent = state;
      cells[3].className = joint.speedOver || joint.torqueOver || joint.overSpeedSteps || joint.overTorqueSteps ? 'bad'
        : joint.demandOver || joint.overDemandSteps ? 'warn' : 'good';
    }
    const torque = summary.peaks.torque;
    const speed = summary.peaks.speed;
    this.$('motor-peak-torque').textContent = `${torque.value.toFixed(2)} N·m`;
    this.$('motor-peak-torque-meta').textContent = `${shortName(torque.joint)} · ${(torque.utilization * 100).toFixed(0)}% · ${torque.time.toFixed(2)} s`;
    this.$('motor-peak-speed').textContent = `${speed.value.toFixed(2)} rad/s`;
    this.$('motor-peak-speed-meta').textContent = `${shortName(speed.joint)} · ${(speed.utilization * 100).toFixed(0)}% · ${speed.time.toFixed(2)} s`;
    this.$('motor-over-summary').textContent = `超速 ${summary.overSteps.speed} 子步/${summary.overSeconds.speed.toFixed(2)}s · 实际扭矩 ${summary.overSteps.torque} 子步 · PD需求 ${summary.overSteps.demand} 子步`;
    const status = this.$('motor-status');
    const actualPast = summary.overSteps.speed + summary.overSteps.torque > 0;
    status.textContent = summary.current.speedOver || summary.current.torqueOver ? '当前超限'
      : summary.current.demandOver ? 'PD需求饱和' : actualPast ? '曾超限' : summary.overSteps.demand ? '曾饱和' : '限值内';
    status.className = `tag ${summary.current.speedOver || summary.current.torqueOver || actualPast ? 'danger'
      : summary.current.demandOver || summary.overSteps.demand ? 'warn' : 'good'}`;

    const joint = joints[this.selected] || joints[0];
    this.$('motor-position').textContent = `${(joint.position * 180 / Math.PI).toFixed(1)}°`;
    this.$('motor-position-meta').textContent = `目标 ${(joint.target * 180 / Math.PI).toFixed(1)}°`;
    this.$('motor-velocity').textContent = `${signed(joint.velocity, 2)} rad/s`;
    this.$('motor-velocity-meta').textContent = `${signed(joint.rpm, 1)} rpm · 峰 ${joint.peakSpeed.toFixed(2)} / ${joint.velocityLimit}`;
    this.$('motor-torque').textContent = `${signed(joint.torque, 2)} N·m`;
    this.$('motor-torque-meta').textContent = `PD ${signed(joint.demandTorque, 1)} · 峰 ${joint.peakTorque.toFixed(1)}/${joint.peakDemandTorque.toFixed(1)} · 限 ${joint.effortLimit}`;
    this.$('motor-power').textContent = `${signed(joint.power, 2)} W`;
    this.$('motor-power-meta').textContent = `峰值 ${joint.peakPower.toFixed(2)} W`;
  }
}
