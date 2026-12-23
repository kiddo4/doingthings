import { useEffect, useRef, useState, type RefObject } from 'react';
import { Heaven, type Hooks, type Input } from './Heaven';

const UI = 'a,button,input,textarea,select,dialog,[data-ui]';
type Props = { input: RefObject<Input>; hooks: RefObject<Hooks>; chosen: RefObject<(id: string | null) => void>; hand: RefObject<HTMLDivElement | null>; onReady: () => void };

function run(host: HTMLElement, { input, hooks, chosen, hand }: Omit<Props, 'onReady'>, fail: (error: unknown) => void) {
  const heaven = new Heaven(host, { sound: (...a) => hooks.current.sound(...a), pick: id => hooks.current.pick(id), touch: () => hooks.current.touch() }), { renderer, camera } = heaven, top = Math.min(devicePixelRatio, heaven.small ? 1.6 : 1.75);
  let ratio = top, handle = 0, last = 0, slow = 0, frames = 0, dead = false, down: { x: number; y: number; t: number; px: number } | null = null; const shown = { x: 0, y: 0 };
  if (import.meta.env.DEV) Object.assign(window, { heaven });
  const resize = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); }; resize();
  const free = (event: Event) => !(event.target instanceof Element && event.target.closest(UI));
  const move = (event: PointerEvent) => { heaven.touching = event.pointerType === 'touch'; if (heaven.touching && !down) return; heaven.aim(event.clientX, event.clientY); if (down) { heaven.drag(event.clientX - down.px); down.px = event.clientX; } if (!heaven.touching) document.body.style.cursor = !free(event) ? '' : input.current.scene === 5 ? 'none' : heaven.hovering() ? 'pointer' : input.current.scene === 4 ? 'grab' : ''; };
  const press = (event: PointerEvent) => { if (!free(event) || event.button) return; heaven.touching = event.pointerType === 'touch'; heaven.aim(event.clientX, event.clientY); down = { x: event.clientX, y: event.clientY, t: performance.now(), px: event.clientX }; };
  const lift = (event: PointerEvent) => { if (!down) return; const tapped = event.type === 'pointerup' && Math.hypot(event.clientX - down.x, event.clientY - down.y) < 9 && performance.now() - down.t < 400; down = null; if (tapped) heaven.tap(); };
  addEventListener('pointermove', move); addEventListener('pointerdown', press); addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  const loop = (now: number) => {
    if (dead) return; handle = requestAnimationFrame(loop); const real = last ? (now - last) / 1000 : 0.016; last = now; if (document.hidden || !innerWidth || !innerHeight) return;
    try { heaven.frame(Math.min(real, 0.05), input.current); } catch (error) { dead = true; cancelAnimationFrame(handle); fail(error); return; }
    // In the last scene your cursor is Adam's hand. Without a mouse, it reaches up by itself.
    const el = hand.current; if (el) { const live = input.current.scene === 5; if (live) { const by = heaven.small || heaven.touching || !heaven.moved, x = by ? heaven.finger.x - 26 - Math.abs(Math.sin(heaven.time * 0.9)) * 30 : heaven.mouse.x, y = by ? heaven.finger.y + 8 : heaven.mouse.y, k = by ? 0.12 : 0.45; shown.x += (x - shown.x) * k; shown.y += (y - shown.y) * k; el.style.transform = `translate3d(${shown.x}px,${shown.y}px,0)`; } el.style.opacity = live && heaven.reveal < 0.5 ? '1' : '0'; }
    if (real < 0.2) { slow += real; frames++; } if (frames === 60) { if (slow / 60 > 0.0225 && ratio > 0.7) { ratio = Math.max(0.7, ratio * 0.85); resize(); } frames = slow = 0; }
  };
  return { heaven, resize, async start() { await heaven.build(); if (dead) return; chosen.current = id => heaven.gallery.choose(id); heaven.scenes.forEach(s => { s.group.visible = true; }); await renderer.compileAsync(heaven.world, camera); if (dead) return; heaven.scenes.forEach(s => { s.group.visible = false; }); handle = requestAnimationFrame(loop); }, stop() { dead = true; cancelAnimationFrame(handle); removeEventListener('pointermove', move); removeEventListener('pointerdown', press); removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); document.body.style.cursor = ''; heaven.dispose(); } };
}

export default function View({ input, hooks, chosen, hand, onReady }: Props) {
  const host = useRef<HTMLDivElement>(null), [failure, setFailure] = useState<Error | null>(null), [shape, setShape] = useState(0);
  useEffect(() => {
    const element = host.current; if (!element) return; let live = true, world: ReturnType<typeof run> | undefined, wait = 0; const width = innerWidth, fail = (error: unknown) => { if (live) setFailure(error instanceof Error ? error : new Error('3D is unavailable.')); };
    const fonts = Promise.race([document.fonts.load('400 80px "Instrument Serif"'), new Promise(done => setTimeout(done, 1500))]);
    void fonts.then(async () => { if (!live) return; world = run(element, { input, hooks, chosen, hand }, fail); world.heaven.renderer.domElement.addEventListener('webglcontextlost', () => fail(new Error('The picture was lost.'))); await world.start(); if (live) onReady(); }).catch(fail);
    const resize = () => { world?.resize(); clearTimeout(wait); wait = window.setTimeout(() => { if (Math.abs(innerWidth - width) > 60) setShape(n => n + 1); }, 350); };
    addEventListener('resize', resize); return () => { live = false; clearTimeout(wait); removeEventListener('resize', resize); world?.stop(); };
  }, [input, hooks, chosen, hand, onReady, shape]);
  if (failure) throw failure;
  return <div className="heaven" ref={host} aria-hidden="true" />;
}
