import * as THREE from 'three';
import { projects } from '../site/projects';
import { Bolt, Clouds, Dust, bank, type Light } from './air';
import { GOLD, OXBLOOD, clamp, device, gilt, glory, lerp, marble, paint, picture, ramp } from './kit';
import type { Heaven } from './Heaven';

export type Shot = { from: THREE.Vector3; to: THREE.Vector3 };
export interface Scene { group: THREE.Group; light: Light; sun: { at: THREE.Vector3; color: number; power: number; fill: number }; clouds: Clouds[]; dust: Dust[]; bolts?: Bolt[]; shot(q: number, out: Shot): void; update(q: number, dt: number): void; enter?(): void; tap?(ray: THREE.Raycaster, x: number, y: number): void; hover?(ray: THREE.Raycaster): boolean; drag?(dx: number): void }
export type Parts = { neptune: THREE.BufferGeometry; hero: THREE.BufferGeometry; queen: THREE.BufferGeometry; eagle: THREE.BufferGeometry };

const v = new THREE.Vector3();
const dark = () => new THREE.MeshPhysicalMaterial({ color: 0x17120f, roughness: 0.25, metalness: 0.6, clearcoat: 1 });
const stone = (geometry: THREE.BufferGeometry, size: number, rim?: number) => { const mesh = new THREE.Mesh(geometry, marble(rim)); mesh.scale.setScalar(size); mesh.castShadow = mesh.receiveShadow = true; return mesh; };
function start(h: Heaven, light: Light, puffs: Parameters<typeof bank>[], dust = 90) {
  const group = new THREE.Group(), clouds = puffs.map(p => new Clouds(bank(...p), light)), motes = new Dust(h.small ? dust / 2 : dust, new THREE.Vector3(26, 14, 16)); clouds.forEach((c, i) => { c.mesh.renderOrder = i ? 1 : -3; group.add(c.mesh); }); group.add(motes.points); return { group, clouds, dust: [motes] };
}
/** Huge painted lettering that lives in the sky, behind the statue. */
function lettering(text: string, height: number, color: string) {
  const map = paint(2048, 1024, c => { c.font = '400 640px "Instrument Serif", Georgia, serif'; c.letterSpacing = '-22px'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const w = c.measureText(text).width, k = Math.min(1, 1960 / w); c.translate(1024, 690); c.scale(k, k); c.fillStyle = color; c.fillText(text, 0, 0); });
  return new THREE.Mesh(new THREE.PlaneGeometry(height * 2, height), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }));
}

/** One. A god, checking his phone. */
export function neptune(h: Heaven, parts: Parts): Scene {
  const light: Light = { top: '#3f7299', mid: '#dcb27c', low: '#cf8a58', sun: [0.02, 0.2], glow: '#e8a24c', rays: 0.5, lit: '#ecd3ac', dark: '#94625c' };
  const base = start(h, light, [[3, 16, 1.6, 17, -9, -26, 11, 2], [9, 13, -1.2, 10, 4.6, -3, 7.5, 0], [21, 7, -2.5, 8, 8, 5, 7, 0]]), bolt = new Bolt();
  const size = 21, god = new THREE.Group(), body = stone(parts.neptune, size); body.position.y = -9.6; body.rotation.y = h.tune.face; god.add(body);
  const phone = device(1.02, 2.12, '/work/zigo.webp', dark(), 0.14, 0.11); phone.position.set(...h.tune.phone); phone.rotation.set(-0.12, 0.28, 0.1); god.add(phone);
  const glow = new THREE.PointLight(0x9fd0ff, 14, 6, 1.8); glow.position.copy(phone.position).add(new THREE.Vector3(0.4, 0.4, 1)); god.add(glow, bolt.group); base.group.add(god);
  const wide = h.half > 6, big = wide ? Math.min(h.half * 0.8, 8) : Math.min(h.half * 1.65, 5.4), left = lettering('doing', big, OXBLOOD), right = lettering('things', big, OXBLOOD);
  if (wide) { left.position.set(-h.half * 0.82, 3.6, -5); right.position.set(h.half * 0.79, 2.1, -5); } else { left.position.set(-h.half * 0.18, 11.7, -5); right.position.set(h.half * 0.2, 9.3, -5); }
  left.renderOrder = right.renderOrder = -2; base.group.add(left, right);
  const strike = (at: THREE.Vector3) => { h.flash = 0.55; h.shake = 0.7; h.hooks.sound('slam', 1, at.x / h.half); bolt.strike(new THREE.Vector3(at.x + (Math.random() - 0.5) * 7, 13, -2), at, 0.055, 4); };
  return {
    ...base, light, bolts: [bolt], sun: { at: new THREE.Vector3(-7, 11, 9), color: 0xffe2b4, power: 3.4, fill: 0.85 },
    shot(q, out) { const far = h.small ? 30 : 24; out.from.set(0, lerp(3.4, 4.8, q), lerp(far, far * 0.62, ramp(q, 0, 1))); out.to.set(0, lerp(3.1, 5.6, q) + (h.half > 6 ? 0 : (1 - q) * 2.1), 0); },
    update() { god.rotation.y = h.lean.x * 0.13 + Math.sin(h.time * 0.3) * 0.025; phone.position.y = h.tune.phone[1] + Math.sin(h.time * 1.4) * 0.05; const k = h.lean.x * 0.35; left.position.x += ((wide ? -h.half * 0.82 : -h.half * 0.18) - k - left.position.x) * 0.1; right.position.x += ((wide ? h.half * 0.79 : h.half * 0.2) - k - right.position.x) * 0.1; },
    tap(ray, x, y) { const hit = ray.intersectObject(body)[0]; strike(hit ? hit.point.add(new THREE.Vector3(0, 0, 0.3)) : v.set(x, y, 0).clone()); },
    hover(ray) { return ray.ray.distanceToPoint(new THREE.Vector3(0, 4, 0)) < 3.2; },
  };
}

/** Two. The most famous almost-touch in the world, finished. */
export function touch(h: Heaven): Scene {
  const light: Light = { top: '#5c8aa3', mid: '#d6bd94', low: '#c98f62', sun: [0, 0.02], glow: '#e9b05e', rays: 0.35, lit: '#ead6b6', dark: '#8a6a68' };
  const base = start(h, light, [[4, 14, -1, 18, -8, -24, 11, 3], [12, 9, -6.2, 13, 5, 1.5, 8, 0]]), burst = new Dust(h.small ? 260 : 620, new THREE.Vector3(9, 7, 6), true), bolt = new Bolt(); base.dust.push(burst);
  const k = h.small ? 0.0068 : Math.min(0.0098, h.half / 1010), y0 = h.small ? 1.6 : 0.9;
  // Both figures hang from their fingertips, so the touch always lands in the same place.
  const adam = new THREE.Group(), god = new THREE.Group(), flat = (url: string, w: number, hh: number, tx: number, ty: number) => { const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * k, hh * k), new THREE.MeshBasicMaterial({ map: picture(url), transparent: true, toneMapped: false, depthWrite: false })); mesh.position.set((0.5 - tx) * w * k, (ty - 0.5) * hh * k, 0); return mesh; };
  adam.add(flat('/heaven/adam.webp', 1100, 839, 0.882, 0.242)); god.add(flat('/heaven/god.webp', 1606, 1120, 0.008, 0.448)); god.position.z = 0.02;
  // Modesty, courtesy of the weather.
  const lap = (dx: number, dy: number) => [-(970 - dx) * k, -(dy - 533) * k] as const, [lx, ly] = lap(470, 930), modest = new Clouds([{ x: lx, y: ly - 0.1, z: 0.5, size: 560 * k, kind: 0 }, { x: lx - 2.6 * k * 100, y: ly - 1.4 * k * 100, z: 0.8, size: 640 * k, kind: 2 }, { x: lx + 3.6 * k * 100, y: ly - 1.5 * k * 100, z: 0.9, size: 620 * k, kind: 3, flip: true }], light); adam.add(modest.mesh); base.clouds.push(modest);
  const under = new Clouds([{ x: 980 * k, y: -640 * k, z: 0.6, size: 1050 * k, kind: 2 }, { x: 1560 * k, y: -420 * k, z: 0.9, size: 900 * k, kind: 1 }, { x: 1700 * k, y: 150 * k, z: 1, size: 700 * k, kind: 3 }], light); god.add(under.mesh); base.clouds.push(under);
  const app = device(1.5, 3.2, '/work/loveup.webp', gilt(), 0.2, 0.14), rays = glory(56, 1.5, 5.2); app.visible = false; rays.position.set(0, y0, -0.8); base.group.add(adam, god, app, rays, burst.points, bolt.group); burst.points.position.set(0, y0, 0.8);
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, map: paint(256, 256, c => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.12, '#ffe9b8'); g.addColorStop(0.4, '#7a4a12'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }) })); flare.position.set(0, y0, 0.9); base.group.add(flare); let met = false;
  return {
    ...base, light, bolts: [bolt], sun: { at: new THREE.Vector3(-4, 9, 9), color: 0xffe6bf, power: 3, fill: 1 }, enter() { met = false; },
    shot(q, out) { const far = h.small ? 25 : 22, z = lerp(far, far * 0.8, ramp(q, 0.05, 0.42)) + ramp(q, 0.42, 0.7) * 3; out.from.set(0, 0.6, z); out.to.set(0, 0.35, 0); },
    update(q) {
      const t = ramp(q, 0.06, 0.42), away = ramp(q, 0.48, 0.72), sway = Math.sin(h.time * 0.8) * 0.05 * (1 - t), gap = lerp(h.small ? 1.5 : 3.6, 0.015, t) + away * (h.small ? 1.1 : 1.7);
      adam.position.set(-gap, y0 - (1 - t) * 0.7 + sway, 0); god.position.set(gap, y0 + (1 - t) * 0.9 - sway, 0.02); adam.rotation.z = (1 - t) * -0.05; god.rotation.z = (1 - t) * -0.06;
      if (t > 0.985 && !met) { met = true; burst.fire(); h.flash = 0.55; h.shake = 0.8; h.hooks.sound('slam', 1, 0); bolt.strike(new THREE.Vector3(0.4, 9, 0.4), new THREE.Vector3(0, y0, 0.5), 0.05, 4); } if (t < 0.9) met = false;
      const charge = ramp(t, 0.55, 1), born = ramp(q, 0.45, 0.68); flare.scale.setScalar((0.6 + charge * 3 + (met ? 2.2 : 0)) * (1 + Math.sin(h.time * 31) * 0.06 * charge)); (flare.material as THREE.MeshBasicMaterial).opacity = charge * (1 - born * 0.55);
      app.visible = born > 0.01; app.scale.setScalar(Math.max(0.01, born) * (h.small ? 0.92 : 1.18)); app.position.set(0, y0 + born * 0.2 + Math.sin(h.time) * 0.08, 1.3); app.rotation.set(0, (1 - born) * Math.PI * 3 + Math.sin(h.time * 0.6) * 0.22 + h.lean.x * 0.25, 0);
      rays.scale.setScalar(Math.max(0.001, ramp(q, 0.46, 0.7))); rays.rotation.z = h.time * 0.05;
    },
    tap(_ray, x, y) { burst.points.position.set(x, y, 1); burst.fire(); h.hooks.sound('pop', 0.8, x / h.half); setTimeout(() => burst.points.position.set(0, y0, 0.8), 2600); },
  };
}

/** Three. Honest labour, new tools. */
export function craft(h: Heaven, parts: Parts): Scene {
  const light: Light = { top: '#2a669b', mid: '#7fb0cc', low: '#e3c496', sun: [0.34, 0.36], glow: '#e6c587', rays: 0.3, lit: '#e6e2d8', dark: '#6d84a0' };
  const base = start(h, light, [[6, 15, 0, 18, -8, -26, 11, 3], [14, 11, -4.1, 11, 4.5, -3, 7.5, 0], [24, 5, -5.2, 9, 8, 6, 7, 0]]), man = new THREE.Group(), body = stone(parts.hero, 11.4, 0xffdfae); body.position.y = 5.8; body.rotation.z = Math.PI; man.add(body);
  // A column, brought up to working height, and a laptop.
  const profile = [[1.25, 0], [1.25, 0.25], [1.05, 0.4], [0.84, 0.55], [0.78, 4.2], [0.98, 4.42], [1.2, 4.6], [1.2, 4.85], [0, 4.85]].map(([x, y]) => new THREE.Vector2(x, y)), shaft = new THREE.LatheGeometry(profile, 72), p = shaft.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0.5 && y < 4.3) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 - 0.055 * Math.abs(Math.cos(a * 10)); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } } shaft.setAttribute('shade', new THREE.BufferAttribute(new Float32Array(p.count).fill(1), 1)); shaft.computeVertexNormals();
  const column = new THREE.Mesh(shaft, marble()); column.castShadow = column.receiveShadow = true; const [dx, dy, dz] = h.tune.desk; column.position.set(dx, dy - 4.85, dz);
  const laptop = new THREE.Group(), metal = new THREE.MeshPhysicalMaterial({ color: 0xd8d3ca, metalness: 0.9, roughness: 0.3 }), deck = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 1.55), metal), lid = device(2.3, 1.5, '/work/valura.webp', metal, 0.09, 0.06), keys = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.75), new THREE.MeshBasicMaterial({ toneMapped: false, map: paint(512, 192, c => { c.fillStyle = '#b9b3a8'; c.fillRect(0, 0, 512, 192); c.fillStyle = '#2b2622'; for (let y = 0; y < 5; y++) for (let x = 0; x < 14; x++) c.fillRect(6 + x * 36, 6 + y * 37, 31, 31); }) }));
  keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.045, -0.12); lid.position.set(0, 0.72, -0.98); lid.rotation.x = -0.28; laptop.add(deck, keys, lid); deck.castShadow = true; laptop.position.set(dx, dy + 0.05, dz); laptop.rotation.y = h.tune.turn; man.add(column, laptop); base.group.add(man);
  // Work in progress, orbiting.
  const shots = ['carryon', 'glint', 'vondr'].map((id, i) => { const g = device(2.7, 1.5, `/work/${id}.webp`, gilt(), 0.1, 0.07); g.userData.i = i; base.group.add(g); return g; });
  const x = h.half > 6 ? -h.half * 0.36 : 0;
  return {
    ...base, light, sun: { at: new THREE.Vector3(8, 11, 8), color: 0xfff1d8, power: 3.5, fill: 1 },
    shot(q, out) { const far = h.small ? 27 : 22, a = lerp(-0.2, 0.24, ramp(q, 0, 0.9)); out.from.set(Math.sin(a) * far, h.small ? 0.8 : 1.4, Math.cos(a) * far - ramp(q, 0.3, 1) * 2.5); out.to.set(0, h.small ? 1.7 : 0.9, 0); },
    update() { man.position.x = x; man.rotation.y = h.lean.x * 0.1; shots.forEach((g, i) => { const a = h.time * 0.22 + (i / 3) * Math.PI * 2; g.position.set(x + Math.cos(a) * 3.9, 3.7 + Math.sin(h.time * 0.7 + i * 2) * 0.3 + i * 0.5, Math.sin(a) * 3 - 4.2); g.rotation.y = Math.cos(a) * 0.5; }); },
    tap(_r, px) { h.hooks.sound('click', 1, px / h.half); shots.forEach(g => { g.rotation.z = (Math.random() - 0.5) * 0.4; }); },
  };
}

/** Four. She has people for that now. They are agents. */
export function queen(h: Heaven, parts: Parts): Scene {
  const light: Light = { top: '#4e4f98', mid: '#ef9a8c', low: '#eeb16c', sun: [0.2, -0.04], glow: '#ee9a50', rays: 0.5, lit: '#eaad96', dark: '#7a4472' };
  const base = start(h, light, [[7, 15, -3.4, 18, -9, -26, 11, 1], [16, 12, -4.4, 11, 4.6, -2.5, 7.5, 0], [26, 5, -5.4, 9, 8, 6, 7, 0]]), x = h.half > 6 ? h.half * 0.34 : 0, bust = new THREE.Group(), body = stone(parts.queen, 8.6, 0xffa07a), rays = glory(72, 2.75, 5.1, 9), disc = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.08, 16, 120), gilt()), ring = new THREE.Group();
  body.position.set(0, -4.5, 0); body.rotation.y = h.tune.queen; rays.position.set(0, 1.3, -2.4); disc.position.copy(rays.position); bust.add(body, rays, disc, ring); bust.position.x = x; base.group.add(bust); const veil = new Clouds([{ x: x + 2.6, y: -3.9, z: 4.2, size: 6.4, kind: 0 }, { x: x - 2.2, y: -4.4, z: 4.4, size: 6.8, kind: 2 }], light); veil.mesh.renderOrder = 2; base.clouds.push(veil); base.group.add(veil.mesh);
  const ids = ['carry', 'buildar', 'bookai', 'unfold', 'meno', 'loveup'], agents = ids.map(id => { const g = device(1.12, 2.4, `/work/${id}.webp`, dark(), 0.15, 0.1); ring.add(g); return g; }); ring.position.y = -1.1; const wide = Math.min(4.9, h.half * 0.95);
  return {
    ...base, light, sun: { at: new THREE.Vector3(7, 5, 9), color: 0xffc18a, power: 3.6, fill: 0.95 },
    shot(q, out) { const far = h.small ? 27 : 22; out.from.set(lerp(-2.4, 2, q), h.small ? 0.4 : 1, far - ramp(q, 0.2, 1) * 3); out.to.set(0, h.small ? 1.6 : 0.8, 0); },
    update(q) { bust.rotation.y = h.lean.x * 0.12; rays.rotation.z = h.time * 0.03; const open = ramp(q, 0.02, 0.24); rays.scale.setScalar(0.6 + open * 0.4); agents.forEach((g, i) => { const a = h.time * 0.34 + q * 2.4 + (i / agents.length) * Math.PI * 2; g.position.set(Math.sin(a) * wide * open, Math.sin(a * 2 + i) * 0.45, Math.cos(a) * 3.7 * open + 0.3); g.rotation.y = Math.sin(a) * 0.75; g.scale.setScalar(Math.max(0.01, open) * (h.small ? 0.8 : 1)); }); },
    tap(_r, px) { h.hooks.sound('pop', 0.9, px / h.half); base.dust[0].fire(); },
  };
}

export type Relics = Scene & { choose(id: string | null): void };
/** Five. Everything the studio has made, hung in the evening sky. */
export function relics(h: Heaven, parts: Parts): Relics {
  const light: Light = { top: '#141d4d', mid: '#5b4a8c', low: '#f0a07a', sun: [0, -0.3], glow: '#ff9f62', rays: 0.35, stars: 1, lit: '#e8b49c', dark: '#3d3a78' };
  const base = start(h, light, [[8, 14, -3, 20, -14, -30, 12, 3], [18, 11, -5.4, 13, 9, 1, 8, 0]], 140), bird = stone(parts.eagle, 5.6, 0xffa97c); bird.position.set(0, -4.9, 0); bird.rotation.y = 0.5; const rays = glory(64, 1.9, 5.2, 12); rays.position.set(0, -1.4, -1.6); base.group.add(bird, rays);
  const n = projects.length, radius = 9.2, scale = h.small ? 0.92 : 1.12, all = projects.map((project, i) => {
    const tile = !project.shot, w = (project.wide ? 3 : tile ? 1.7 : 1.5) * scale, hh = (project.id === 'carryon' || project.id === 'kraite' ? 2.32 : project.wide ? 1.6 : tile ? 1.7 : 3.05) * scale, g = device(w, hh, `/work/${project.id}${tile ? '-icon' : ''}.webp`, gilt(), (tile ? 0.36 : project.wide ? 0.12 : 0.2) * scale, 0.14); g.traverse(o => { o.userData.id = project.id; }); base.group.add(g); return { id: project.id, g, i, near: 0 };
  });
  let spin = 0, speed = 0, held: string | null = null, back = 0;
  const scene: Relics = {
    ...base, light, sun: { at: new THREE.Vector3(-3, 6, 11), color: 0xffc9a0, power: 3.2, fill: 0.8 },
    shot(q, out) { const far = h.small ? 26 : 23; out.from.set(0, h.small ? 1.6 : 1.8, far); out.to.set(0, h.small ? 1.1 : 0.7, 0); void q; },
    update(q, dt) {
      speed += ((held ? 0 : 0.1) - speed) * Math.min(1, dt * 1.6); spin += speed * dt; back += ((held ? 1 : 0) - back) * Math.min(1, dt * 3.5); rays.rotation.z = -h.time * 0.04; bird.rotation.y = 0.5 + h.lean.x * 0.2;
      for (const one of all) {
        const a = spin + q * 1.6 + (one.i / n) * Math.PI * 2, row = one.i % 2 ? 1 : -1; one.near += ((one.id === held ? 1 : 0) - one.near) * Math.min(1, dt * 5); const t = one.near, e = t * t * (3 - 2 * t), wide = h.half > 6;
        v.set(Math.sin(a) * radius * (1 + back * 0.5), row * 1.7 + Math.sin(h.time * 0.8 + one.i * 1.7) * 0.16 + back * 1.4, Math.cos(a) * radius * 0.72 - 0.5 - back * 13); one.g.position.copy(v).lerp(new THREE.Vector3(wide ? -h.half * 0.3 : 0, wide ? 1.1 : 3.4, 9.5), e); one.g.rotation.set(0, lerp(Math.sin(a) * 0.55, wide ? 0.16 : 0, e) + (held && one.id !== held ? 0 : h.lean.x * 0.12), Math.sin(h.time * 0.6 + one.i) * 0.03 * (1 - e)); one.g.scale.setScalar(lerp(1, h.small ? 0.72 : 1.05, e));
      }
      if (held && (q > 0.8 || q < 0)) h.hooks.pick(null);
    },
    tap(ray, x, y) { if (held) { h.hooks.pick(null); return; } const hit = ray.intersectObjects(all.map(a => a.g), true)[0]; if (hit) { h.hooks.pick(hit.object.userData.id as string); h.hooks.sound('click', 1, x / h.half); } else { h.hooks.sound('pop', 0.6, x / h.half); void y; } },
    hover(ray) { return !held && ray.intersectObjects(all.map(a => a.g), true).length > 0; },
    drag(dx) { if (!held) { spin += dx * 0.004; speed = clamp(dx * 0.12, -2.4, 2.4); } }, choose(id) { held = id; }, enter() { speed = 1.6; },
  };
  return scene;
}

/** Six. He is pointing at you. */
export function reach(h: Heaven): Scene {
  const light: Light = { top: '#c67f3a', mid: '#e3b566', low: '#e6c48c', sun: [h.half > 6 ? 0.04 : 0, 0.02], glow: '#edbb62', rays: 0.6, lit: '#f0d9b2', dark: '#ad7450' };
  const base = start(h, light, [[10, 14, -1, 19, -8, -26, 12, 3], [20, 10, -6, 13, 5, 1, 8, 0]]), k = h.small ? 0.0062 : Math.min(0.0098, h.half / 1010), wide = h.half > 6, tip = new THREE.Vector3(wide ? h.half * 0.03 : -h.half * 0.12, wide ? -0.55 : 0.6, 0), burst = new Dust(h.small ? 260 : 620, new THREE.Vector3(9, 7, 6), true), bolt = new Bolt(), god = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1606 * k, 1120 * k), new THREE.MeshBasicMaterial({ map: picture('/heaven/god.webp'), transparent: true, toneMapped: false, depthWrite: false })); mesh.position.set(0.492 * 1606 * k, -0.052 * 1120 * k, 0); god.add(mesh); const under = new Clouds([{ x: 900 * k, y: -640 * k, z: 0.6, size: 1050 * k, kind: 2 }, { x: 1500 * k, y: -440 * k, z: 0.9, size: 900 * k, kind: 1 }, { x: 1700 * k, y: 150 * k, z: 1, size: 700 * k, kind: 3 }], light); god.add(under.mesh); base.clouds.push(under);
  burst.points.position.copy(tip).setZ(0.8); base.dust.push(burst); base.group.add(god, burst.points, bolt.group);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.33, 0.37, 64), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, toneMapped: false, depthWrite: false })); halo.position.copy(tip).setZ(0.3); base.group.add(halo); let last = -9;
  const spark = () => { if (h.time - last < 3) return; last = h.time; burst.fire(); h.flash = 0.55; h.shake = 0.9; h.hooks.sound('slam', 1, 0); bolt.strike(new THREE.Vector3(tip.x - 1, 9, 0.4), tip.clone().setZ(0.5), 0.05, 5); h.hooks.touch(); };
  return {
    ...base, light, bolts: [bolt], sun: { at: new THREE.Vector3(-4, 9, 9), color: 0xffe6bf, power: 3, fill: 1 },
    shot(_q, out) { const far = h.small ? 25 : 21; out.from.set(0, 0.3, far); out.to.set(0, 0.2, 0); },
    update() { god.position.copy(tip); god.position.y += Math.sin(h.time * 0.8) * 0.06; god.position.x += h.reveal * 5; const p = (h.time * 0.6) % 1; halo.scale.setScalar(0.7 + p * 1.7); (halo.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.9; const at = h.screen(tip); h.finger.set(at.x, at.y); if (h.moved && !h.touching && h.reveal < 0.1 && Math.hypot(h.mouse.x - at.x, h.mouse.y - at.y) < 26) spark(); },
    tap(_r, x, y) { if (Math.hypot(x - tip.x, y - tip.y) < 1.3) spark(); }, hover() { return false; },
  };
}
