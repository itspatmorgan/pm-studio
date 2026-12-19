import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import { drawings } from '../experiments';
import { caption } from '../grid';
import { usePatternInks } from '../inks';
import { clock, lightAt, skyAt } from '../living/figures';
import wow from '../wow.module.css';

// Two of his own projects, there to be played with in the page: a street to walk along and turn the day on, and an engine that's
// always drawing. Neither opens anything. Each has one line under it that says what's on screen and nothing else.

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const still = () => document.documentElement.dataset.previewSurface === 'embed';

/* The street */

const WIDE = 5200 / 592;
const W = 960;
const H = 84;
const MID = 50;
/** How high the sun is, from -1 to 1. Lisbon's noon is nearer half past twelve. */
const sun = (h: number) => -Math.cos(((h - 0.6) / 24) * Math.PI * 2);
const yAt = (h: number) => MID - sun(h) * 36;
const curve = Array.from({ length: 97 }, (_, i) => `${i ? 'L' : 'M'}${((i / 96) * W).toFixed(1)} ${yAt(i / 4).toFixed(1)}`).join('');

/** Walks by itself until it's taken hold of. A drag walks it, and the sun under it turns the day. */
export function Street({ now, hour, onHour }: { now: number; hour: number | null; onHour: (h: number | null) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const walk = useRef({ at: 0.06, speed: 1, held: null as null | { x: number; at: number }, taken: false });
  const reduced = useReduced();
  const at = hour ?? now;
  const l = lightAt(at);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let before = 0;
    let way = 1;
    const place = () => {
      const far = el.clientHeight * WIDE - el.clientWidth;
      if (strip.current) strip.current.style.transform = `translateX(${-walk.current.at * Math.max(0, far)}px)`;
      return far;
    };
    const tick = (t: number) => {
      const w = walk.current;
      const dt = before ? Math.min(60, t - before) / 1000 : 0;
      before = t;
      if (!w.taken) {
        w.at = clamp(w.at + (way * 14 * dt) / Math.max(1, place()));
        if (w.at >= 1 || w.at <= 0) way = -way;
      }
      place();
      raf = requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(place);
    size.observe(el);
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      before = 0;
      if (e.isIntersecting && !reduced && !still()) raf = requestAnimationFrame(tick);
    });
    watch.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      watch.disconnect();
    };
  }, [reduced]);
  const to = (v: number) => {
    const w = walk.current;
    const el = root.current!;
    w.taken = true;
    w.at = clamp(v);
    if (strip.current) strip.current.style.transform = `translateX(${-w.at * Math.max(0, el.clientHeight * WIDE - el.clientWidth)}px)`;
  };
  const drop = () => void (walk.current.held = null);
  const turn = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onHour(clamp((e.clientX - box.left) / box.width) * 23.99);
  };
  const x = (at / 24) * W;
  return (
    <div>
      <div
        ref={root}
        role="slider"
        tabIndex={0}
        aria-label="Walk along the street"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-valuetext={`The street at ${clock(at)}`}
        className="relative aspect-[4/3] cursor-grab touch-pan-y overflow-hidden border border-foreground/20 select-none active:cursor-grabbing sm:aspect-[16/10]"
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          walk.current.held = { x: e.clientX, at: walk.current.at };
        }}
        onPointerMove={e => {
          const held = walk.current.held;
          if (held) to(held.at - (e.clientX - held.x) / Math.max(1, e.currentTarget.clientHeight * WIDE - e.currentTarget.clientWidth));
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
        onKeyDown={(k: KeyboardEvent) => {
          const by = { ArrowRight: 0.06, ArrowLeft: -0.06 }[k.key];
          if (!by) return;
          to(walk.current.at + by);
          k.preventDefault();
        }}
      >
        <div ref={strip} className="absolute inset-y-0 left-0" style={{ aspectRatio: '5200 / 592' }}>
          {([[day, 1], [golden, l.gold], [dusk, l.blue], [night, l.dark]] as const).map(([src, o]) => (
            <img key={src} src={src} alt="" loading="lazy" draggable={false} className="pointer-events-none absolute inset-0 size-full max-w-none transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: o }} />
          ))}
        </div>
      </div>
      {/* The sun's height through a day. What's under the line is night. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="The time of day"
        aria-valuemin={0}
        aria-valuemax={24}
        aria-valuenow={Math.round(at * 10) / 10}
        aria-valuetext={`${clock(at)}, and ${skyAt(at)}`}
        className="relative mt-5 cursor-ew-resize touch-pan-y select-none"
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          turn(e);
        }}
        onPointerMove={e => e.currentTarget.hasPointerCapture(e.pointerId) && turn(e)}
        onKeyDown={(k: KeyboardEvent) => {
          const by = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[k.key];
          if (!by) return;
          onHour(clamp(at + by, 0, 23.99));
          k.preventDefault();
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible text-(--pen)" fill="none" aria-hidden="true">
          <path d={`M0 ${MID}H${W}`} stroke="currentColor" strokeOpacity="0.35" vectorEffect="non-scaling-stroke" />
          <path d={curve} stroke="currentColor" vectorEffect="non-scaling-stroke" />
          {Array.from({ length: 25 }, (_, h) => <path key={h} d={`M${(h / 24) * W} ${MID}v${h % 6 ? 4 : 9}`} stroke="currentColor" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />)}
          <path d={`M${x} ${yAt(at)}V${MID}`} stroke="currentColor" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        </svg>
        <i aria-hidden="true" className={`absolute size-5 -translate-1/2 rounded-full border border-(--pen) ${sun(at) > 0 ? 'bg-(--brand-stock)' : 'bg-background'}`} style={{ left: `${(at / 24) * 100}%`, top: `${(yAt(at) / H) * 100}%` }} />
      </div>
      <p className={`${caption} mt-2 flex justify-between gap-6`}>
        <span>{clock(at)}, {skyAt(at)}</span>
        {hour !== null && <button type="button" onClick={() => onHour(null)} className="cursor-pointer underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Back to now</button>}
      </p>
    </div>
  );
}

/* The engine */

const stills = import.meta.glob<string>('../../hosted-media/patterns-sand/*.webp', { eager: true, import: 'default', query: '?url' });

function Range({ name, value, min, max, onChange }: { name: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-3">
      <span>{name}</span>
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={e => onChange(Number(e.target.value))} className={`${wow.range} w-20 sm:w-28`} />
    </label>
  );
}

/** One drawing, live, with the other seven beside it. Pressing one draws it. */
export function Engine() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const reduced = useReduced();
  const inks = usePatternInks();
  const [at, setAt] = useState(0);
  const [seed, setSeed] = useState<number>(drawings[0].seed);
  const [scale, setScale] = useState(1);
  const [weight, setWeight] = useState(1);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '200px' });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const d = drawings[at];
  const image = (pattern: string) => stills[`../../hosted-media/patterns-sand/${pattern}-${dark ? 'dark' : 'light'}.webp`];
  const ink = inks?.[dark ? 'dark' : 'light'];
  return (
    <div ref={root}>
      <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:grid-rows-4 md:gap-3">
        <div className="relative col-span-4 row-span-4 aspect-square touch-pan-y overflow-hidden border border-foreground/20">
          <img src={image(d.pattern)} alt="" className="absolute inset-0 size-full object-cover" />
          {seen && !still() && (
            <div className="absolute inset-0">
              <PatternCanvas pattern={d.pattern} seed={seed} theme={dark ? 'dark' : 'light'} colors={ink && { bg: ink.bg, ink: ink.ink }} settings={{ scale, weight }} motion={!reduced} label={`${d.name}, being drawn`} />
            </div>
          )}
        </div>
        {drawings.map((p, i) => (
          <button
            key={p.pattern}
            type="button"
            aria-label={p.name}
            title={p.name}
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setSeed(p.seed);
            }}
            className="relative aspect-square cursor-pointer overflow-hidden border border-foreground/20 transition-colors hover:border-(--pen) aria-pressed:border-(--pen) aria-pressed:outline aria-pressed:outline-(--pen)"
          >
            <img src={image(p.pattern)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[14px]">
        <p className={caption}>{d.name}, no. {seed}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Range name="Scale" value={scale} min={0.5} max={2} onChange={setScale} />
          <Range name="Line" value={weight} min={0.5} max={2.5} onChange={setWeight} />
          <button type="button" onClick={() => setSeed(1 + Math.floor(Math.random() * 998))} className="cursor-pointer border border-foreground/25 px-3.5 py-2 transition-colors hover:border-foreground">Draw another</button>
        </div>
      </div>
    </div>
  );
}
