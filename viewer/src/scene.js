import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { rootYaw } from './observation.js';

export class RoboRigoScene {
  constructor(container, assets, model, geometries) {
    this.container = container;
    this.assets = assets;
    this.model = model;
    this.geometries = geometries;
    this.nodes = [];
    this.follow = true;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#111a21');
    this.scene.fog = new THREE.Fog('#111a21', 7, 24);
    this.camera = new THREE.PerspectiveCamera(43, 1, 0.015, 100);
    this.camera.up.set(0, 0, 1);
    this.camera.position.set(1.25, -1.75, 1.05);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.88;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.replaceChildren(this.renderer.domElement);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0, 0.25);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.45;
    this.controls.maxDistance = 8;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.update();

    this.scene.add(new THREE.HemisphereLight(0xd8e7ee, 0x263139, 1.15));
    const key = new THREE.DirectionalLight(0xf2f5f2, 2.05);
    key.position.set(2.4, -3.2, 5.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -2.5;
    key.shadow.camera.right = 2.5;
    key.shadow.camera.top = 2.5;
    key.shadow.camera.bottom = -2.5;
    key.shadow.camera.near = 0.2;
    key.shadow.camera.far = 14;
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.012;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x78b9b0, 0.7);
    rim.position.set(-3, 2, 2.5);
    this.scene.add(rim);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({
      color: 0x111b22, roughness: 0.96, metalness: 0.02,
    }));
    ground.receiveShadow = true;
    this.scene.add(ground);
    const grid = new THREE.GridHelper(30, 60, 0x2a3b43, 0x1c2a32);
    grid.rotation.x = Math.PI / 2;
    grid.position.z = 0.0006;
    grid.material.transparent = true;
    grid.material.opacity = 0.68;
    this.scene.add(grid);

    this.buildRobotNodes();
    this.commandArrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.6, 0x69e0c2, 0.12, 0.065);
    this.scene.add(this.commandArrow);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  static async create(container, assets, model, assetUrl, onProgress = () => {}) {
    const paths = [...new Set(assets.visuals.map((geom) => geom.mesh))];
    const loader = new STLLoader();
    const geometries = new Map();
    let loaded = 0;
    await Promise.all(paths.map(async (path) => {
      const response = await fetch(assetUrl(path));
      if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
      const geometry = loader.parse(await response.arrayBuffer());
      geometry.computeBoundingSphere();
      geometries.set(path, geometry);
      loaded++;
      onProgress(loaded / paths.length, `构建原生外观 ${loaded} / ${paths.length}`);
    }));
    return new RoboRigoScene(container, assets, model, geometries);
  }

  buildRobotNodes() {
    const collisionMaterial = new THREE.MeshBasicMaterial({
      color: 0x63d9d0, wireframe: true, transparent: true, opacity: 0.34, depthWrite: false,
    });
    const build = (record, collision) => {
      const rgba = record.rgba;
      const material = collision ? collisionMaterial : new THREE.MeshStandardMaterial({
        color: new THREE.Color().setRGB(rgba[0], rgba[1], rgba[2], THREE.SRGBColorSpace),
        roughness: 0.54,
        metalness: 0.12,
      });
      const mesh = new THREE.Mesh(this.geometries.get(record.mesh), material);
      mesh.name = record.name;
      mesh.castShadow = !collision;
      mesh.receiveShadow = !collision;
      mesh.visible = !collision;
      const node = {
        mesh,
        bodyId: this.model.body(record.body).id,
        localPosition: new THREE.Vector3(...record.position),
        localQuaternion: new THREE.Quaternion(record.quaternion[1], record.quaternion[2], record.quaternion[3], record.quaternion[0]),
        collision,
      };
      this.nodes.push(node);
      this.scene.add(mesh);
    };
    this.assets.visuals.forEach((geom) => build(geom, false));
    this.assets.collisions.forEach((geom) => build(geom, true));
  }

  sync(data, command) {
    const bodyPosition = new THREE.Vector3();
    const bodyQuaternion = new THREE.Quaternion();
    for (const node of this.nodes) {
      const p = node.bodyId * 3;
      const q = node.bodyId * 4;
      bodyPosition.set(data.xpos[p], data.xpos[p + 1], data.xpos[p + 2]);
      bodyQuaternion.set(data.xquat[q + 1], data.xquat[q + 2], data.xquat[q + 3], data.xquat[q]);
      node.mesh.position.copy(node.localPosition).applyQuaternion(bodyQuaternion).add(bodyPosition);
      node.mesh.quaternion.copy(bodyQuaternion).multiply(node.localQuaternion);
    }
    if (this.follow) {
      const desired = new THREE.Vector3(data.qpos[0], data.qpos[1], data.qpos[2] + 0.08);
      const delta = desired.sub(this.controls.target).multiplyScalar(0.14);
      this.controls.target.add(delta);
      this.camera.position.add(delta);
    }
    const speed = Math.hypot(command.vx, command.vy);
    this.commandArrow.visible = speed > 0.025;
    if (this.commandArrow.visible) {
      this.commandArrow.position.set(data.qpos[0], data.qpos[1], 0.025);
      const yaw = rootYaw(data.qpos);
      const c = Math.cos(yaw), s = Math.sin(yaw);
      this.commandArrow.setDirection(new THREE.Vector3(c * command.vx - s * command.vy, s * command.vx + c * command.vy, 0).normalize());
      this.commandArrow.setLength(0.25 + speed * 0.85, 0.11, 0.055);
    }
    this.controls.update();
  }

  showCollisions(visible) {
    for (const node of this.nodes) if (node.collision) node.mesh.visible = visible;
  }

  home(data) {
    const root = new THREE.Vector3(data.qpos[0], data.qpos[1], data.qpos[2] + 0.05);
    this.controls.target.copy(root);
    this.camera.position.copy(root).add(new THREE.Vector3(1.25, -1.75, 0.75));
    this.controls.update();
  }

  resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
