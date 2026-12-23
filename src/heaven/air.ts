import * as THREE from 'three';
import { loader, random } from './kit';

export type Light = { top: string; mid: string; low: string; sun: [number, number]; glow: string; rays: number; stars?: number; lit: string; dark: string };
const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}`;

/** A painted ceiling: colour, thin high cloud, a sun and its rays. */
export class Sky {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  constructor() {
    const c = () => ({ value: new THREE.Color() });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { top: c(), mid: c(), low: c(), glow: c(), sun: { value: new THREE.Vector2() }, rays: { value: 0 }, stars: { value: 0 }, flash: { value: 0 }, time: { value: 0 }, aspect: { value: 1 }, look: { value: new THREE.Vector2() } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `varying vec2 v;uniform vec3 top,mid,low,glow;uniform vec2 sun,look;uniform float rays,stars,flash,time,aspect;${NOISE}
      void main(){vec2 p=(v-.5)*vec2(aspect,1.)+look;float y=clamp(v.y+look.y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.48,y));c=mix(c,top,smoothstep(.4,1.,y));
      vec2 w=p*vec2(1.5,3.2)+vec2(time*.006,0.);float f=fbm(w+fbm(w*1.7+4.)*1.3);c=mix(c,mix(mid,vec3(1.,.97,.9),.55),smoothstep(.46,.86,f)*.6*(1.-stars*.75));
      vec2 d=p-sun*vec2(aspect,1.);float r=length(d),a=atan(d.y,d.x);float beam=n(vec2(a*7.+time*.03,1.))*.6+n(vec2(a*19.-time*.05,7.))*.4;
      c+=glow*(exp(-r*r*16.)*.5+exp(-r*2.7)*.3+rays*smoothstep(.42,.95,beam)*exp(-r*1.35)*.6);
      float peak=max(c.r,max(c.g,c.b));c*=mix(1.,(.62+.3*(1.-exp(-(peak-.62)/.3)))/max(peak,.001),step(.62,peak)); // The sun glows, it never glares.
      if(stars>0.){vec2 g=p*46.;vec2 id=floor(g);float s=h(id);vec2 o=fract(g)-.5-(vec2(h(id+3.),h(id+7.))-.5)*.7;c+=stars*step(.93,s)*smoothstep(.12,0.,length(o))*(.55+.45*sin(time*1.6+s*90.))*smoothstep(.35,.8,v.y)*vec3(1.,.93,.8);}
      c+=flash*vec3(.85,.9,1.);c+=(h(v*917.+time)-.5)*.018;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
  }
  set(light: Light) { const u = this.mesh.material.uniforms; for (const key of ['top', 'mid', 'low', 'glow'] as const) u[key].value.set(light[key]); u.sun.value.set(...light.sun); u.rays.value = light.rays; u.stars.value = light.stars ?? 0; }
}

export type Puff = { x: number; y: number; z: number; size: number; kind?: number; flip?: boolean; alpha?: number };
const SHAPE = [2.35, 1.95, 2.9, 1.7];
let atlas: THREE.Texture | undefined;
export const cloudsReady = () => new Promise<void>((done, fail) => { atlas ??= loader.load('/heaven/clouds.webp', () => done(), undefined, () => fail(new Error('The clouds did not arrive.'))); if ((atlas.image as HTMLImageElement | null)?.width) done(); });

/** Clouds sculpted in advance as real volumes, then lit here: red is light from above, green from the side. */
export class Clouds {
  mesh: THREE.InstancedMesh<THREE.InstancedBufferGeometry | THREE.BufferGeometry, THREE.ShaderMaterial>;
  constructor(puffs: Puff[], light: Light) {
    const list = [...puffs].sort((a, b) => a.z - b.z), geometry = new THREE.PlaneGeometry(1, 1), info = new Float32Array(list.length * 4), r = random(list.length * 7);
    const m = new THREE.Matrix4();
    const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { atlas: { value: atlas }, time: { value: 0 }, lit: { value: new THREE.Color(light.lit) }, dark: { value: new THREE.Color(light.dark) }, haze: { value: new THREE.Color(light.mid) }, flash: { value: 0 }, fade: { value: 1 } },
      vertexShader: `attribute vec4 info;varying vec2 vUv;varying float vA,vFar;uniform float time;
      void main(){vec4 at=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float w=length(instanceMatrix[0].xyz),h=length(instanceMatrix[1].xyz);at.x+=sin(time*.11+info.z*40.)*w*.03;at.y+=sin(time*.17+info.z*70.)*h*.025;
      vec4 e=viewMatrix*at;vFar=-e.z;e.xy+=position.xy*vec2(w,h);float k=info.x;vec2 q=vec2(info.y>.5?1.-uv.x:uv.x,uv.y);vUv=(vec2(mod(k,2.)*1024.+12.+q.x*1000.,(1.-floor(k/2.))*512.+12.+q.y*488.))/vec2(2048.,1024.);vA=info.w*smoothstep(1.5,7.,vFar);gl_Position=projectionMatrix*e;}`,
      fragmentShader: `uniform sampler2D atlas;uniform vec3 lit,dark,haze;uniform float flash,fade;varying vec2 vUv;varying float vA,vFar;
      void main(){vec4 t=texture2D(atlas,vUv);if(t.a<.01)discard;float l=clamp(t.r*.95+t.g*.35,0.,1.);vec3 c=mix(dark,lit,smoothstep(.02,.8,l))*(.8+.28*t.b);c=mix(c,haze,smoothstep(30.,95.,vFar)*.8);c+=flash*(.3+t.r)*vec3(.8,.88,1.);gl_FragColor=vec4(c,t.a*vA*fade);
      #include <colorspace_fragment>
      }` });
    this.mesh = new THREE.InstancedMesh(geometry, material, list.length);
    list.forEach((p, i) => { const kind = p.kind ?? Math.floor(r() * 4); m.makeScale(p.size, p.size / SHAPE[kind], 1).setPosition(p.x, p.y, p.z); this.mesh.setMatrixAt(i, m); info.set([kind, (p.flip ?? r() > 0.5) ? 1 : 0, r(), p.alpha ?? 1], i * 4); });
    geometry.setAttribute('info', new THREE.InstancedBufferAttribute(info, 4)); this.mesh.frustumCulled = false;
  }
}
/** A bank of cloud between two depths. */
export function bank(seed: number, count: number, y: number, spread: number, near: number, far: number, size: number, rise = 0): Puff[] {
  const r = random(seed); return Array.from({ length: count }, (_, i) => { const t = (i + r() * 0.8) / count, z = near + (far - near) * t; return { x: (r() - 0.5) * 2 * spread * (1 + t * 0.6), y: y + rise * t + (r() - 0.5) * size * 0.14, z, size: size * (0.75 + r() * 0.6) }; });
}

/** Gold dust in the light, and a burst of it when something important happens. */
export class Dust {
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>; private since = 99;
  constructor(count: number, box: THREE.Vector3, burst = false) {
    const r = random(count), p = new Float32Array(count * 3), s = new Float32Array(count);
    for (let i = 0; i < count; i++) { if (burst) { const a = r() * Math.PI * 2, y = r() * 2 - 1, k = Math.sqrt(1 - y * y), v = 0.25 + r() ** 2; p.set([Math.cos(a) * k * v * box.x, y * v * box.y, Math.sin(a) * k * v * box.z], i * 3); } else p.set([(r() - 0.5) * box.x, (r() - 0.5) * box.y, (r() - 0.5) * box.z], i * 3); s[i] = r(); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); geometry.setAttribute('seed', new THREE.BufferAttribute(s, 1));
    this.points = new THREE.Points(geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { time: { value: 0 }, burst: { value: burst ? 1 : 0 }, since: { value: 99 }, scale: { value: 1 } },
      vertexShader: `attribute float seed;uniform float time,burst,since,scale;varying float vA;void main(){vec3 p=position;if(burst>.5){p*=1.-exp(-since*2.6);p.y-=since*since*.35*(.4+seed);vA=smoothstep(2.6,0.,since-seed*.8);}else{p+=vec3(sin(time*.2+seed*50.),sin(time*.27+seed*80.),0.)*.7;vA=.25+.75*pow(.5+.5*sin(time*(.6+seed)+seed*60.),3.);}vec4 e=modelViewMatrix*vec4(p,1.);gl_PointSize=scale*(burst>.5?70.:46.)*(.35+seed*seed)/-e.z*2.;gl_Position=projectionMatrix*e;}`,
      fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=exp(-d*d*28.)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.72,.3)*a*1.5,a);
      #include <colorspace_fragment>
      }` }));
    this.points.frustumCulled = false; this.points.renderOrder = 5;
  }
  fire() { this.since = 0; }
  tick(time: number, dt: number, scale: number) { this.since += dt; const u = this.points.material.uniforms; u.time.value = time; u.since.value = this.since; u.scale.value = scale; }
}

/** Lightning. Redrawn every time, never the same twice. */
export class Bolt {
  group = new THREE.Group(); private life = 0; private lines: THREE.Mesh[] = []; private material = new THREE.MeshBasicMaterial({ color: 0xfff3cf, transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false });
  strike(from: THREE.Vector3, to: THREE.Vector3, width = 0.05, branches = 3) {
    this.clear(); this.life = 1; const path = (a: THREE.Vector3, b: THREE.Vector3, w: number, wild: number) => { const n = 14, pts = Array.from({ length: n + 1 }, (_, i) => { const p = a.clone().lerp(b, i / n), k = Math.sin((i / n) * Math.PI) * wild; return p.add(new THREE.Vector3((Math.random() - 0.5) * k, (Math.random() - 0.5) * k, (Math.random() - 0.5) * k * 0.3)); }); const curve = new THREE.CurvePath<THREE.Vector3>(); for (let i = 0; i < n; i++) curve.add(new THREE.LineCurve3(pts[i], pts[i + 1])); const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve as unknown as THREE.Curve<THREE.Vector3>, n * 3, w, 5), this.material); this.lines.push(mesh); this.group.add(mesh); return pts; };
    const far = from.distanceTo(to), main = path(from, to, width, far * 0.13); for (let i = 0; i < branches; i++) { const s = main[3 + Math.floor(Math.random() * 8)]; path(s, s.clone().add(new THREE.Vector3((Math.random() - 0.5) * far * 0.6, (to.y - from.y) * 0.25 + (Math.random() - 0.5) * far * 0.25, 0)), width * 0.45, far * 0.07); }
  }
  private clear() { this.lines.forEach(l => { l.geometry.dispose(); l.removeFromParent(); }); this.lines = []; }
  tick(dt: number) { if (this.life <= 0) return; this.life -= dt * 2.4; this.material.opacity = Math.max(0, this.life) * (0.55 + Math.random() * 0.45); if (this.life <= 0) this.clear(); }
}
