import * as THREE from 'three';
import { Clouds, Sky, bank, cloudsReady } from './air';
import { clamp, lerp, ramp, statue } from './kit';
import { craft, neptune, queen, reach, relics, touch, type Relics, type Scene, type Shot } from './scenes';

export type Hit = 'thud' | 'pop' | 'slam' | 'click';
export type Hooks = { sound(kind: Hit, strength: number, at: number): void; pick(id: string | null): void; touch(): void };
/** Which scene, how far through it, and how deep in the cloud between scenes. */
export type Input = { scene: number; q: number; wipe: number; motion: boolean };
const FOV = 30;

export class Heaven {
  renderer: THREE.WebGLRenderer; world = new THREE.Scene(); camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 160); sky = new Sky(); scenes: Scene[] = []; gallery!: Relics; hooks: Hooks;
  half = 8; small = false; time = 0; flash = 0; shake = 0; reveal = 1; motion = true; moved = false; touching = false;
  lean = new THREE.Vector2(); mouse = new THREE.Vector2(-999, -999); finger = new THREE.Vector2(-999, -999); ray = new THREE.Raycaster();
  /** Placements found by eye. */
  tune = { face: Math.PI, queen: Math.PI, phone: [-2.35, 2.35, 2.1] as [number, number, number], desk: [-3.1, -1.05, 1.2] as [number, number, number], turn: 0.75 };
  private ndc = new THREE.Vector2(); private key = new THREE.DirectionalLight(); private fill = new THREE.HemisphereLight(0xdfeaff, 0xffcf9e, 1); private at: Shot = { from: new THREE.Vector3(), to: new THREE.Vector3() }; private now = -1; private env?: THREE.WebGLRenderTarget; private rush!: Clouds; private rushMatrix = new THREE.Matrix4();

  constructor(host: HTMLElement, hooks: Hooks) {
    this.hooks = hooks; const w = host.clientWidth || innerWidth || 1280, h = host.clientHeight || innerHeight || 720; this.small = w / h < 0.95 || w < 760;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.92; host.appendChild(this.renderer.domElement);
    this.camera.aspect = w / h; this.half = 22 * Math.tan((FOV * Math.PI) / 360) * (w / h); this.world.add(this.sky.mesh, this.key, this.key.target, this.fill);
    this.key.castShadow = true; this.key.shadow.mapSize.setScalar(this.small ? 1024 : 2048); this.key.shadow.radius = 5; this.key.shadow.bias = -0.0008; this.key.shadow.normalBias = 0.035; const c = this.key.shadow.camera; c.left = c.bottom = -11; c.right = c.top = 11; c.near = 1; c.far = 50;
  }

  async build() {
    const [a, b, c, d] = await Promise.all([statue('neptune'), statue('hero'), statue('queen'), statue('eagle'), cloudsReady()]), parts = { neptune: a, hero: b, queen: c, eagle: d };
    this.env = this.reflections(); this.world.environment = this.env.texture; this.world.environmentIntensity = 0.55;
    this.gallery = relics(this, parts); this.scenes = [neptune(this, parts), touch(this), craft(this, parts), queen(this, parts), this.gallery, reach(this)];
    this.scenes.forEach(s => { s.group.visible = false; this.world.add(s.group); });
    // The cloud you fly through on the way to the next thing.
    this.rush = new Clouds(bank(77, 22, 0, 9, 0, -46, 13).map((p, i) => ({ ...p, y: Math.sin(i * 2.4) * 4.6 })), this.scenes[0].light); this.rush.mesh.renderOrder = 8; this.world.add(this.rush.mesh);
  }
  private reflections() {
    const room = new THREE.Scene(), dome = new THREE.SphereGeometry(40, 40, 30), p = dome.attributes.position, tint: number[] = [], c = new THREE.Color(), low = new THREE.Color(0xc98a52), mid = new THREE.Color(0xffe1b0), top = new THREE.Color(0x6fa9dc); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 40; c.copy(y < 0 ? low : mid).lerp(y < 0 ? mid : top, y < 0 ? 1 + y : ramp(y, 0.05, 0.8)); tint.push(c.r, c.g, c.b); } dome.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); room.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const lamp = (x: number, y: number, z: number, w: number, h: number, power: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power * 0.9, power * 0.72), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }; lamp(-14, 12, 12, 9, 9, 9); lamp(16, 4, 6, 3, 12, 5); lamp(0, -3, 18, 16, 1.2, 4);
    const maker = new THREE.PMREMGenerator(this.renderer), out = maker.fromScene(room, 0.02); maker.dispose(); return out;
  }

  aim(x: number, y: number) { this.mouse.set(x, y); this.ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2); this.moved = true; }
  private cast() { this.camera.updateMatrixWorld(); this.ray.setFromCamera(this.ndc, this.camera); const { origin, direction } = this.ray.ray, t = Math.abs(direction.z) > 0.001 ? -origin.z / direction.z : 0; return { x: origin.x + direction.x * t, y: origin.y + direction.y * t }; }
  tap() { const at = this.cast(); this.scenes[this.now]?.tap?.(this.ray, at.x, at.y); }
  hovering() { this.cast(); return !!this.scenes[this.now]?.hover?.(this.ray); }
  drag(dx: number) { this.scenes[this.now]?.drag?.(dx); }
  screen(p: THREE.Vector3) { const v = p.clone().project(this.camera); return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (0.5 - v.y * 0.5) * innerHeight }; }

  frame(dt: number, input: Input) {
    this.motion = input.motion; const pace = this.motion ? 1 : 0.15; this.time += dt * pace; const scene = this.scenes[input.scene]; if (!scene) return;
    if (this.now !== input.scene) { if (this.now >= 0) this.scenes[this.now].group.visible = false; this.now = input.scene; scene.group.visible = true; this.sky.set(scene.light); this.key.color.set(scene.sun.color); this.key.intensity = scene.sun.power; this.key.position.copy(scene.sun.at).setLength(24); this.fill.intensity = scene.sun.fill; const u = this.rush.mesh.material.uniforms; u.lit.value.set(scene.light.lit); u.dark.value.set(scene.light.dark); u.haze.value.set(scene.light.mid); scene.enter?.(); }
    const lean = this.motion && this.moved && !this.small ? 1 : 0; this.lean.x += (this.ndc.x * lean - this.lean.x) * Math.min(1, dt * 3); this.lean.y += (this.ndc.y * lean - this.lean.y) * Math.min(1, dt * 3);
    this.flash *= Math.exp(-dt * 5.5); this.shake *= Math.exp(-dt * 6); const flash = this.motion ? this.flash : this.flash * 0.2; this.reveal = lerp(this.reveal, Math.abs(input.wipe), Math.min(1, dt * 7));
    scene.shot(input.q, this.at); const { from, to } = this.at, w = this.motion ? input.wipe : 0, push = w > 0 ? -w * w * 9 : w * w * 9; // Leaving, you rush in. Arriving, you come out of the cloud.
    const jolt = this.motion ? this.shake : 0; this.camera.position.set(from.x + this.lean.x * 1.1 + Math.sin(this.time * 71) * jolt * 0.12, from.y + this.lean.y * 0.5 + Math.sin(this.time * 83) * jolt * 0.16, from.z + push); this.camera.lookAt(to.x + this.lean.x * 0.2, to.y, to.z); this.camera.updateMatrixWorld();
    scene.update(input.q, dt); const scale = this.renderer.getDrawingBufferSize(new THREE.Vector2()).y / 800;
    for (const c of scene.clouds) { const u = c.mesh.material.uniforms; u.time.value = this.time; u.flash.value = flash; } for (const d of scene.dust) d.tick(this.time, dt, scale); for (const b of scene.bolts ?? []) b.tick(dt);
    const near = clamp(Math.abs(w) * 1.25); this.rush.mesh.visible = near > 0.01; if (near > 0.01) { this.rush.mesh.material.uniforms.fade.value = ramp(near, 0, 0.55); this.rush.mesh.material.uniforms.time.value = this.time; this.rushMatrix.copy(this.camera.matrixWorld); this.rush.mesh.matrixAutoUpdate = false; this.rush.mesh.matrix.copy(this.rushMatrix).multiply(new THREE.Matrix4().makeTranslation(0, 0, (w > 0 ? w - 1 : w + 1) * 20 + 4)); }
    const s = this.sky.mesh.material.uniforms; s.time.value = this.time; s.flash.value = flash * 0.75; s.aspect.value = this.camera.aspect; s.look.value.set(this.lean.x * 0.02, this.lean.y * 0.02);
    this.renderer.render(this.world, this.camera);
  }
  dispose() { this.world.traverse(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : [o.material]) { m.map?.dispose(); m.dispose(); } if (o instanceof THREE.InstancedMesh) o.dispose(); } }); this.key.shadow.dispose(); this.env?.dispose(); this.renderer.dispose(); this.renderer.domElement.remove(); }
}
