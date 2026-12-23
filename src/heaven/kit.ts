import * as THREE from 'three';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (x: number, a: number, b: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function random(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const OXBLOOD = '#6b1f16', CREAM = '#fff6e4', GOLD = 0xd9a441;

/** A museum scan, simplified, with its own shadows baked into every point. One unit tall, standing on zero. */
export async function statue(name: string) {
  const response = await fetch(`/heaven/${name}.bin`); if (!response.ok) throw new Error(`Missing ${name}`);
  const file = await response.arrayBuffer(); await MeshoptDecoder.ready;
  const [count, indices, a, b] = new Uint32Array(file, 0, 4), vertices = new Uint8Array(count * 12), index = new Uint8Array(indices * 4);
  MeshoptDecoder.decodeVertexBuffer(vertices, count, 12, new Uint8Array(file, 16, a)); MeshoptDecoder.decodeIndexBuffer(index, indices, 4, new Uint8Array(file, 16 + a, b));
  const read = new DataView(vertices.buffer), position = new Float32Array(count * 3), normal = new Int8Array(count * 3), shade = new Uint8Array(count);
  for (let i = 0; i < count; i++) { const at = i * 12; position[i * 3] = (read.getUint16(at, true) - 32768) / 32767; position[i * 3 + 1] = read.getUint16(at + 2, true) / 65534; position[i * 3 + 2] = (read.getUint16(at + 4, true) - 32768) / 32767; for (let k = 0; k < 3; k++) normal[i * 3 + k] = read.getInt8(at + 8 + k); shade[i] = read.getUint8(at + 11); }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(position, 3)); geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3, true)); geometry.setAttribute('shade', new THREE.BufferAttribute(shade, 1, true)); geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(index.buffer), 1));
  return geometry;
}

/** Warm stone: faint veins, honey in the creases, light bleeding through the edges. */
export function marble(rim: THREE.ColorRepresentation = 0xffc67a, power = 0.55) {
  const material = new THREE.MeshPhysicalMaterial({ color: 0xf6efe3, roughness: 0.46, clearcoat: 0.22, clearcoatRoughness: 0.35 });
  material.onBeforeCompile = shader => {
    shader.uniforms.rim = { value: new THREE.Color(rim).multiplyScalar(power) };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float shade; varying float vShade; varying vec3 vStone;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShade=shade; vStone=position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 rim; varying float vShade; varying vec3 vStone;
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float vein=n3(vStone*7.)*.6+n3(vStone*17.)*.3+n3(vStone*41.)*.1; vein=smoothstep(.0,.055,abs(vein-.5));
      diffuseColor.rgb*=mix(vec3(.83,.81,.80),vec3(1.),vein*.6+.4); diffuseColor.rgb*=mix(vec3(.60,.36,.21),vec3(1.),smoothstep(.02,.78,vShade));`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
      reflectedLight.indirectDiffuse*=vShade*vShade*.9+.1; reflectedLight.indirectSpecular*=vShade; reflectedLight.directDiffuse*=mix(.5,1.,vShade); reflectedLight.directSpecular*=vShade;
      reflectedLight.indirectDiffuse+=rim*pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6)*vShade;`);
  };
  return material;
}
export const gilt = () => new THREE.MeshStandardMaterial({ color: 0xf0b64f, metalness: 1, roughness: 0.27 });

export const loader = new THREE.TextureLoader();
export function picture(url: string) { const map = loader.load(url); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map; }
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; draw(canvas.getContext('2d')!); const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map; }
/** Fill w × h with the picture, cropping from the bottom. */
export function cover(map: THREE.Texture, w: number, h: number) {
  const fit = () => { const image = map.image as HTMLImageElement | undefined; if (!image?.width) return; const a = image.width / image.height, b = w / h; if (a > b) { map.repeat.set(b / a, 1); map.offset.set((1 - b / a) / 2, 0); } else { map.repeat.set(1, a / b); map.offset.set(0, 1 - a / b); } };
  return fit;
}
function outline(w: number, h: number, r: number) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }
/** A device: polished body, lit screen. */
export function device(w: number, h: number, url: string, body: THREE.Material, r = 0.12, d = 0.09) {
  const group = new THREE.Group(), b = d * 0.28, shell = new THREE.ExtrudeGeometry(outline(w, h, r), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: 0, bevelSegments: 4, curveSegments: 10 }); shell.translate(0, 0, -d / 2 + b);
  const glass = new THREE.ShapeGeometry(outline(w, h, r), 10), p = glass.attributes.position, uv = glass.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const map = loader.load(url, t => { cover(t, w, h)(); }); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const screen = new THREE.Mesh(glass, new THREE.MeshBasicMaterial({ map, toneMapped: false })); screen.position.z = d / 2 + 0.004; const back = new THREE.Mesh(shell, body); back.castShadow = true; group.add(back, screen); return group;
}

/** Baroque rays, the kind that hang behind altars. */
export function glory(count: number, inner: number, outer: number, seed = 4) {
  const r = random(seed), blade = new THREE.ConeGeometry(0.5, 1, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.35).translate(0, 0.5, 0), mesh = new THREE.InstancedMesh(blade, gilt(), count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < count; i++) { const a = (i / count) * Math.PI * 2, long = i % 2 ? lerp(0.72, 1, r()) : lerp(0.42, 0.66, r()), wide = (Math.PI * 2 * inner / count) * 0.82; q.setFromAxisAngle(z, a - Math.PI / 2); m.compose(new THREE.Vector3(Math.cos(a) * inner, Math.sin(a) * inner, (i % 2) * -0.06), q, new THREE.Vector3(wide, (outer - inner) * long, wide)); mesh.setMatrixAt(i, m); }
  return mesh;
}
