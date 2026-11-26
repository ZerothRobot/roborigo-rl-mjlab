const RPM_PER_RAD_S = 60 / (2 * Math.PI);
const LIMIT_EPSILON = 1e-3;

const peak = (joint, field) => ({
  value: joint[field], time: joint[`${field}Time`], jointIndex: joint.index, joint: joint.name,
});

/**
 * Samples real MuJoCo joint output at every 200 Hz physics substep. Torque is the
 * applied generalized joint torque; demand is the unclipped PD request.
 */
export class ActuatorMonitor {
  constructor(assets) {
    this.names = assets.joints;
    this.effort = assets.effort;
    this.velocityLimit = assets.velocityLimit;
    this.sampleDt = assets.physics.timestep;
    if (this.effort.length !== this.names.length || this.velocityLimit.length !== this.names.length) {
      throw new Error('Actuator limit arrays must match the 21-joint order');
    }
    this.reset();
  }

  reset() {
    this.time = 0;
    this.samples = 0;
    this.overSteps = { torque: 0, speed: 0, demand: 0 };
    this.joints = this.names.map((name, index) => ({
      index, name, position: 0, target: 0, velocity: 0, rpm: 0, torque: 0, demandTorque: 0, power: 0,
      effortLimit: this.effort[index], velocityLimit: this.velocityLimit[index],
      torqueUtilization: 0, speedUtilization: 0, demandUtilization: 0,
      torqueOver: false, speedOver: false, demandOver: false,
      peakTorque: 0, peakTorqueTime: 0, peakTorqueLimit: this.effort[index],
      peakDemandTorque: 0, peakDemandTorqueTime: 0, peakDemandTorqueLimit: this.effort[index],
      peakSpeed: 0, peakSpeedTime: 0, peakPower: 0, peakPowerTime: 0,
      overTorqueSteps: 0, overSpeedSteps: 0, overDemandSteps: 0,
    }));
  }

  record({ time, qpos, qvel, appliedTorque, demandTorque, torqueLimit = null, target }, jointQpos, jointDof, countStep = true) {
    let anyTorque = false;
    let anySpeed = false;
    let anyDemand = false;
    for (let i = 0; i < this.joints.length; i++) {
      const joint = this.joints[i];
      const velocity = qvel[jointDof[i]];
      const torque = appliedTorque[i];
      const demand = demandTorque[i];
      const absVelocity = Math.abs(velocity);
      const absTorque = Math.abs(torque);
      const absDemand = Math.abs(demand);
      joint.effortLimit = torqueLimit ? torqueLimit[i] : this.effort[i];
      joint.position = qpos[jointQpos[i]];
      joint.target = target[i];
      joint.velocity = velocity;
      joint.rpm = velocity * RPM_PER_RAD_S;
      joint.torque = torque;
      joint.demandTorque = demand;
      joint.power = torque * velocity;
      joint.torqueUtilization = absTorque / joint.effortLimit;
      joint.speedUtilization = absVelocity / joint.velocityLimit;
      joint.demandUtilization = absDemand / joint.effortLimit;
      joint.torqueOver = absTorque > this.effort[i] + LIMIT_EPSILON;
      joint.speedOver = absVelocity > joint.velocityLimit + LIMIT_EPSILON;
      joint.demandOver = absDemand > joint.effortLimit + LIMIT_EPSILON;
      anyTorque ||= joint.torqueOver;
      anySpeed ||= joint.speedOver;
      anyDemand ||= joint.demandOver;
      if (absTorque > joint.peakTorque) { joint.peakTorque = absTorque; joint.peakTorqueTime = time; joint.peakTorqueLimit = joint.effortLimit; }
      if (absDemand > joint.peakDemandTorque) { joint.peakDemandTorque = absDemand; joint.peakDemandTorqueTime = time; joint.peakDemandTorqueLimit = joint.effortLimit; }
      if (absVelocity > joint.peakSpeed) { joint.peakSpeed = absVelocity; joint.peakSpeedTime = time; }
      if (Math.abs(joint.power) > joint.peakPower) { joint.peakPower = Math.abs(joint.power); joint.peakPowerTime = time; }
      if (countStep) {
        if (joint.torqueOver) joint.overTorqueSteps++;
        if (joint.speedOver) joint.overSpeedSteps++;
        if (joint.demandOver) joint.overDemandSteps++;
      }
    }
    if (countStep) {
      this.samples++;
      if (anyTorque) this.overSteps.torque++;
      if (anySpeed) this.overSteps.speed++;
      if (anyDemand) this.overSteps.demand++;
    }
    this.time = time;
  }

  snapshot() {
    const joints = this.joints.map((joint) => ({ ...joint }));
    const maximum = (field) => {
      let best = joints[0];
      for (const joint of joints) if (joint[field] > best[field]) best = joint;
      return best;
    };
    const globalPeak = (field, limitField = null) => {
      let best = joints[0];
      for (const joint of joints) if (joint[field] > best[field]) best = joint;
      const result = peak(best, field);
      if (limitField) {
        result.limit = field === 'peakTorque' || field === 'peakDemandTorque' ? best[`${field}Limit`] : best[limitField];
        result.utilization = best[field] / result.limit;
      }
      return result;
    };
    const currentTorque = maximum('torqueUtilization');
    const currentSpeed = maximum('speedUtilization');
    return {
      time: this.time,
      samples: this.samples,
      sampleRate: 1 / this.sampleDt,
      joints,
      summary: {
        overSteps: { ...this.overSteps },
        overSeconds: Object.fromEntries(Object.entries(this.overSteps).map(([key, value]) => [key, value * this.sampleDt])),
        current: {
          torque: { joint: currentTorque.name, value: currentTorque.torque, utilization: currentTorque.torqueUtilization },
          speed: { joint: currentSpeed.name, value: currentSpeed.velocity, utilization: currentSpeed.speedUtilization },
          torqueOver: joints.some((joint) => joint.torqueOver),
          speedOver: joints.some((joint) => joint.speedOver),
          demandOver: joints.some((joint) => joint.demandOver),
        },
        peaks: {
          torque: globalPeak('peakTorque', 'effortLimit'),
          demandTorque: globalPeak('peakDemandTorque', 'effortLimit'),
          speed: globalPeak('peakSpeed', 'velocityLimit'),
          power: globalPeak('peakPower'),
        },
      },
    };
  }
}
