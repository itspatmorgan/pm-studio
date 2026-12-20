import { useEffect, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import day from '../../assets/hosted-media/street/street-day.webp';
import dusk from '../../assets/hosted-media/street/street-dusk.webp';
import golden from '../../assets/hosted-media/street/street-golden.webp';
import night from '../../assets/hosted-media/street/street-night.webp';
import { Caption } from '../figure';
import { useReduced } from '../theme-hooks';
import { clock, lightAt, skyAt } from './light';

// The street from Rua dos Azulejos, there to be walked in the page. The sun under it turns the day.

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const still = () => document.documentElement.dataset.previewSurface === 'embed';

const WIDE = 5200 / 592;
const W = 960;
const H = 84;
const MID = 50;
/** How high the sun is, from -1 to 1. Lisbon's noon is nearer half past twelve. */
const sun = (h: number) => -Math.cos(((h - 0.6) / 24) * Math.PI * 2);
const yAt = (h: number) => MID - sun(h) * 36;
const curve = Array.from({ length: 97 }, (_, i) => `${i ? 'L' : 'M'}${((i / 96) * W).toFixed(1)} ${yAt(i / 4).toFixed(1)}`).join('');

/** Walks by itself until it's taken hold of. A drag walks it, and the sun under it turns the day. */
export function Street({ now, hour, onHour, opens }: { now: number; hour: number | null; onHour: (h: number | null) => void; /** The way into the real one, in its corner. */ opens?: ReactNode }) {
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
    <figure>
      {/* The edge is out here, so what's in the corner sits inside it. */}
      <div className="relative border border-foreground/20">
        <div
          ref={root}
          role="slider"
          tabIndex={0}
          aria-label="Walk along the street"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-valuetext={`The street at ${clock(at)}`}
          className="relative aspect-[4/3] cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing sm:aspect-[16/10]"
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
        {opens}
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
        <i aria-hidden="true" className={`absolute size-5 -translate-1/2 rounded-full border border-(--pen) ${sun(at) > 0 ? 'bg-(--stock)' : 'bg-background'}`} style={{ left: `${(at / 24) * 100}%`, top: `${(yAt(at) / H) * 100}%` }} />
      </div>
      <Caption className="mt-4!" controls={hour !== null && <button type="button" onClick={() => onHour(null)} className="underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">Back to now</button>}>
        {clock(at)}, {skyAt(at)}
      </Caption>
    </figure>
  );
}
