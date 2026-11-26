import * as THREE from 'three';

export const DRAG_MAX_LENGTH = 1.15;
export const DRAG_IMPULSE_SCALE = 4.8;

export function computeDragVector(start, end) {
  return end.clone().sub(start).clampLength(0, DRAG_MAX_LENGTH);
}

export class RobotDragController {
  constructor(scene, simulation, onNotice) {
    this.view = scene;
    this.simulation = simulation;
    this.onNotice = onNotice;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.plane = new THREE.Plane();
    this.start = new THREE.Vector3();
    this.vector = new THREE.Vector3();
    this.lastImpulse = new THREE.Vector3();
    this.pointerId = null;
    this.arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0, 0x69e0c2, 0.13, 0.07);
    this.arrow.visible = false;
    this.view.scene.add(this.arrow);
  }

  get active() { return this.pointerId !== null; }

  install() {
    const canvas = this.view.renderer.domElement;
    canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || this.active) return;
      const hit = this.hitRobot(event);
      if (!hit) return;
      this.plane.setFromNormalAndCoplanarPoint(this.view.camera.getWorldDirection(new THREE.Vector3()), hit.point);
      const start = this.raycaster.ray.intersectPlane(this.plane, new THREE.Vector3());
      if (!start) return;
      this.pointerId = event.pointerId;
      this.start.copy(start);
      this.vector.set(0, 0, 0);
      this.view.controls.enabled = false;
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = 'grabbing';
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    canvas.addEventListener('pointermove', (event) => {
      if (!this.active) {
        canvas.style.cursor = this.hitRobot(event) ? 'pointer' : '';
        return;
      }
      if (event.pointerId !== this.pointerId) return;
      this.updatePointer(event);
      const end = this.raycaster.ray.intersectPlane(this.plane, new THREE.Vector3());
      if (!end) return;
      this.vector.copy(computeDragVector(this.start, end));
      const length = this.vector.length();
      this.arrow.position.copy(this.start);
      this.arrow.setDirection(length > 0.001 ? this.vector.clone().normalize() : new THREE.Vector3(1, 0, 0));
      this.arrow.setLength(length, 0.13, 0.07);
      this.arrow.visible = true;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    const release = (event) => {
      if (!this.active || event.pointerId !== this.pointerId) return;
      this.lastImpulse.copy(this.vector).multiplyScalar(DRAG_IMPULSE_SCALE);
      this.simulation.data.qvel[0] += this.lastImpulse.x;
      this.simulation.data.qvel[1] += this.lastImpulse.y;
      this.simulation.data.qvel[2] += this.lastImpulse.z;
      if (this.lastImpulse.lengthSq() > 0.0025) this.onNotice('已施加拖拽冲量；这是推动，不是搬运。倒地可按 R 复位。');
      this.cancel();
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    canvas.addEventListener('pointerup', release, true);
    canvas.addEventListener('pointercancel', release, true);
  }

  cancel() {
    this.pointerId = null;
    this.vector.set(0, 0, 0);
    this.arrow.visible = false;
    this.view.controls.enabled = true;
    this.view.renderer.domElement.style.cursor = '';
  }

  updatePointer(event) {
    const bounds = this.view.renderer.domElement.getBoundingClientRect();
    this.pointer.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.view.camera);
  }

  hitRobot(event) {
    this.updatePointer(event);
    const meshes = this.view.nodes.filter((node) => !node.collision).map((node) => node.mesh);
    return this.raycaster.intersectObjects(meshes, false)[0] || null;
  }
}
