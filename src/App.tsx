import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { Hooks, Input } from './heaven/Heaven';
import ProjectBrief from './site/ProjectBrief';
import { FilmScore } from './site/score';
import Work, { Links } from './site/Work';
import WorldBoundary from './site/WorldBoundary';
import { projects } from './site/projects';
import './App.css';
const View = lazy(() => import('./heaven/View'));
const EMAIL = 'smith@doingthings.xyz';
/** The scenes, whether the words on them are dark or light, and how long you stay. */
const SCENES = [{ id: 'top', ink: true, long: 230 }, { id: 'touch', ink: true, long: 420 }, { id: 'services', ink: true, long: 330 }, { id: 'agents', ink: false, long: 300 }, { id: 'work', ink: false, long: 330 }, { id: 'begin', ink: true, long: 150 }];
const SERVICES = ['Research', 'Prototypes', 'Design', 'Software', 'AI products'];

export default function App() {
  const [ready, setReady] = useState(false), [sound, setSound] = useState(false), [motion, setMotion] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [room, setRoom] = useState(0), [met, setMet] = useState(false), [service, setService] = useState(0), [picked, setPicked] = useState<string | null>(null), [brief, setBrief] = useState(false), [copied, setCopied] = useState(false), [ink, setInk] = useState(false);
  const score = useRef<FilmScore | null>(null), wants = useRef(true), list = useRef<HTMLDialogElement>(null), hand = useRef<HTMLDivElement>(null), mist = useRef<HTMLDivElement>(null), sections = useRef<(HTMLElement | null)[]>([]);
  const input = useRef<Input>({ scene: 0, q: 0, wipe: 0, motion }), chosen = useRef<(id: string | null) => void>(() => {});
  const choose = useCallback((id: string | null) => { setPicked(id); chosen.current(id); }, []);
  const hooks = useRef<Hooks>({ sound: (kind, strength, at) => score.current?.hit(kind, strength, at), pick: choose, touch: () => { setTimeout(() => setBrief(true), 1100); } });
  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    const track = new FilmScore(setSound); score.current = track;
    const begin = (event?: Event) => { if (!wants.current || track.enabled || document.hidden || (event?.target as HTMLElement | null)?.closest?.('.sound')) return; void track.enable(event?.isTrusted).catch(() => {}); };
    begin(); const gestures = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'] as const; gestures.forEach(name => addEventListener(name, begin, { passive: true, capture: true }));
    const seen = () => { if (document.hidden) track.suspend(); else track.resume(); }; document.addEventListener('visibilitychange', seen);
    return () => { gestures.forEach(name => removeEventListener(name, begin, true)); document.removeEventListener('visibilitychange', seen); track.dispose(); score.current = null; };
  }, []);
  useEffect(() => { document.documentElement.dataset.motion = motion ? 'on' : 'off'; input.current.motion = motion; }, [motion]);
  useEffect(() => { document.body.style.overflow = brief ? 'hidden' : ''; }, [brief]);
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0; const vh = innerHeight; let now = 0; sections.current.forEach((element, i) => { if (element && element.getBoundingClientRect().top <= vh * 0.5) now = i; });
      const box = sections.current[now]!.getBoundingClientRect(), last = now === SCENES.length - 1, gone = vh * 0.5 - box.top, q = Math.min(1, Math.max(0, (gone - vh * 0.5) / (box.height - vh * 0.5))), reach = vh * 0.62;
      // The mist is thickest exactly on the line between two scenes.
      const arriving = now ? Math.max(0, 1 - gone / reach) : 0, leaving = last ? 0 : Math.max(0, 1 - (box.height - gone) / reach), wipe = leaving > arriving ? leaving : -arriving;
      Object.assign(input.current, { scene: now, q, wipe }); if (mist.current) mist.current.style.opacity = String(Math.min(1, Math.max(0, Math.abs(wipe) * 2.1 - 0.95)));
      setRoom(now); setInk(now === SCENES.length - 1); score.current?.scene(now); setMet(now === 1 && q > 0.42); if (now === 2) setService(Math.min(SERVICES.length - 1, Math.floor(q * 1.25 * SERVICES.length)));
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(read); }; addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', scroll); read();
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', scroll); removeEventListener('resize', scroll); };
  }, []);

  const toggleSound = () => { wants.current = !sound; if (sound) score.current?.mute(); else void score.current?.enable(true).catch(() => {}); };
  const copyEmail = async () => { try { await navigator.clipboard.writeText(EMAIL); setCopied(true); setTimeout(() => setCopied(false), 2200); } catch { location.href = `mailto:${EMAIL}`; } };
  const project = projects.find(one => one.id === picked), next = () => { const i = projects.findIndex(one => one.id === picked); choose(projects[(i + 1) % projects.length].id); };
  useEffect(() => { if (!picked) return; const key = (event: KeyboardEvent) => { if (event.key === 'Escape') choose(null); }; addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [picked, choose]);
  const section = (i: number, label: string, children: React.ReactNode) => <section key={SCENES[i].id} id={SCENES[i].id} ref={element => { sections.current[i] = element; }} className={`scene ${SCENES[i].ink ? 'ink' : ''}`} style={{ height: `${SCENES[i].long}svh` }} aria-label={label}><div className="frame">{children}</div></section>;

  return <div className={`site${ready ? ' ready' : ''}`}>
    <a className="skip" href="#begin">Skip to contact</a>
    <WorldBoundary onReady={onReady}><Suspense fallback={null}><View input={input} hooks={hooks} chosen={chosen} hand={hand} onReady={onReady} /></Suspense></WorldBoundary>
    <div className="mist" ref={mist} aria-hidden="true" />
    <header className={ink ? 'ink' : ''}>
      <a className="mark" href="#top">doingthings</a>
      <nav aria-label="Main"><a href="#work">work</a><button className="sound" onClick={toggleSound} aria-pressed={sound}>{sound ? 'sound on' : 'sound off'}</button><button className="motion" onClick={() => setMotion(!motion)} aria-pressed={motion}>{motion ? 'less motion' : 'more motion'}</button><button className="pill" onClick={() => setBrief(true)}>start something</button></nav>
    </header>
    <main>
      {section(0, 'doingthings', <><h1 className="sr-only">doing things</h1><p className="line low">The gods have work to do.<br /><span>We make software, AI products and agents.</span></p></>)}
      {section(1, 'How it starts', <h2 className="line big" key={String(met)}>{met ? 'We bring it to life.' : 'You bring the idea.'}</h2>)}
      {section(2, 'What we do', <div className="craft"><h2>Made by hand.<br />Mostly.</h2><ul>{SERVICES.map((name, i) => <li key={name} className={i === service ? 'on' : ''}>{name}</li>)}</ul></div>)}
      {section(3, 'AI agents', <div className="queen"><h2>And agents for everything else.</h2><p>They answer, book, brief and follow up, so people don’t have to.</p></div>)}
      {section(4, 'Work', <>{!picked && <div className="works"><h2>Works of wonder.</h2><p>Pick one up, or <button data-ui onClick={() => list.current?.showModal()}>read the list</button>.</p></div>}</>)}
      {section(5, 'Start something', <div className="ask"><h2>Have something worth <em>doing?</em></h2><div className="ways"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><span><button className="pill solid" onClick={() => setBrief(true)}>start something</button><button className="pill" onClick={() => void copyEmail()}>{copied ? 'copied' : 'copy email'}</button></span><p>We usually reply within a day.</p></div></div>)}
    </main>
    {project && room === 4 && <aside className="card" data-ui aria-live="polite"><span>{project.kind}</span><h2>{project.name}</h2><p>{project.what}</p><Links project={project} /><div className="card-moves"><button className="pill solid" onClick={next}>next</button><button className="pill" onClick={() => choose(null)}>put it back</button></div></aside>}
    <dialog ref={list} className="list" aria-labelledby="list-title" onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close(); }}><button className="list-close" onClick={() => list.current?.close()} aria-label="Close">×</button><h2 id="list-title">Works of wonder</h2><Work /><p className="credits">Statues: Neptune, restored by Iustinian Funie (Musée de la Romanité); Lucius Quinctius Cincinnatus by J. C. W. Beyer (Schönbrunn, Vienna); Zenobia by Harriet Hosmer and Striding Eagle (Saint Louis Art Museum). Scans by Oliver Laric, <a href="https://threedscans.com" target="_blank" rel="noreferrer">Three D Scans</a>. Fresco: Michelangelo, The Creation of Adam.</p></dialog>
    <ProjectBrief open={brief} onClose={() => setBrief(false)} />
    <div className="hand" ref={hand} aria-hidden="true"><img src="/heaven/hand.webp" alt="" /></div>
    <div className="curtain" aria-hidden="true"><span>doing things</span></div>
  </div>;
}
