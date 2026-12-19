import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { NativeBuilder } from '@/systems/website/components/query-builder';
import { social } from '@/systems/website/components/site-shell';
import { useDark } from '@/systems/website/components/theme-hooks';
import { serif } from '../book';
import { useInk } from '../inks';
import { roles } from '../content';
import { link, Out } from '../grid';
import { lightAt } from '../living/figures';
import living from '../living/living.module.css';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import { Computer } from './computer';
import { everyEssay } from './essays';
import type { Ctl } from './knobs';
import { Cast } from './hatch';
import { Sheet } from './guide';
import styles from './stage.module.css';

// What plays on the stage. Each fills whatever it's given, from a phone to a wall.

/** The size of a thing, as laid out. */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    const watch = new ResizeObserver(read);
    watch.observe(el);
    read();
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}

/** A case study's own demo. It keeps time with the film, and it's always seen whole. On a phone,
 * where whole is too small to read, the camera moves in on the part that's being talked about. */
export function Demo({ c, product = '', wide, computer, children }: { c: Ctl; product?: string; wide?: boolean; /** It's first seen on the computer it was made for. */ computer?: boolean; children: ReactNode }) {
  const { playing } = c;
  const [room, { w, h }] = useSize<HTMLDivElement>();
  const [demo, natural] = useSize<HTMLDivElement>();
  const phone = w > 0 && w < 761;
  const width = phone && !c.cam ? w : wide ? 1240 : 1010;
  const whole = natural.h ? Math.min(w / width, h / natural.h) : 0;
  const [, wideY, part, phoneX] = c.cam ?? [0.5, 0.5, 0, 0.5];
  const across = part && phone ? 0.52 : 0;
  const measured = whole > 0;
  // Until it's measured it keeps its own size, unseen. A demo plays only while it's on screen, and at no size it never is.
  const scale = !measured ? 1 : across ? w / (across * width) : whole;
  // The camera moves from shot to shot, and not into the first.
  const [placed, setPlaced] = useState(false);
  useEffect(() => {
    if (!measured) return;
    const t = window.setTimeout(() => setPlaced(true), 100);
    return () => window.clearTimeout(t);
  }, [measured]);
  const x = phone ? phoneX : 0.5;
  // Shorter than its room, it sits in the middle of it.
  const y = natural.h * scale < h ? 0.5 : wideY;
  useEffect(() => {
    const keep = () => {
      const button = demo.current?.querySelector<HTMLButtonElement>('.cs-tour-play');
      const says = button?.getAttribute('aria-label') ?? '';
      if (button && ((says.startsWith('Pause') && !playing) || (says.startsWith('Play') && playing))) button.click();
    };
    const t = window.setTimeout(keep, 60);
    return () => window.clearTimeout(t);
  }, [playing, demo]);
  const screen = (
    <div ref={room} inert className="texture-bg absolute inset-0 overflow-hidden">
      <div
        ref={demo}
        className={`cs-page ${product} absolute top-0 left-0 origin-top-left [&_.cs-stage]:!m-0 [&_.cs-stage]:!max-w-none [&_.cs-stage]:!rounded-none [&_.cs-stage]:!bg-none [&_.cs-tour]:!hidden`}
        style={{ width, maxWidth: 'none', margin: 0, padding: 0, transform: measured ? `translate(${w / 2 - x * width * scale}px, ${h / 2 - y * natural.h * scale}px) scale(${scale})` : undefined, opacity: measured ? 1 : 0, transition: c.still || !placed ? 'none' : 'transform 1100ms cubic-bezier(0.6, 0, 0.1, 1)' }}
      >
        {children}
      </div>
    </div>
  );
  return computer && !c.phone ? <Computer pose={c.pose} still={c.still}>{screen}</Computer> : screen;
}

/** Something drawn at a size of its own, as large as fits. */
export function Fit({ w, h, most = 3, children }: { w: number; h: number; most?: number; children: ReactNode }) {
  const [ref, size] = useSize<HTMLDivElement>();
  return (
    <div ref={ref} className="relative size-full min-h-0 min-w-0">
      <div className="absolute top-1/2 left-1/2" style={{ width: w, height: h, transform: `translate(-50%, -50%) scale(${Math.min(most, size.w / w, size.h / h)})`, visibility: size.w ? undefined : 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

/** A stretch of one film, filling the stage. */
export function Reel({ src, poster, from, to, playing, label, phone }: { src: string; poster: string; from: number; to: number; playing: boolean; label: string; /** Where a phone looks, across the picture. */ phone: string }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const put = () => {
      // Running straight on from the stretch before, it isn't cut.
      if (Math.abs(el.currentTime - from) > 0.6) el.currentTime = from + 0.01;
    };
    if (el.readyState > 0) put();
    else el.addEventListener('loadedmetadata', put, { once: true });
    const round = () => {
      if (el.currentTime > to + 0.4) el.currentTime = from + 0.01;
    };
    el.addEventListener('timeupdate', round);
    return () => {
      el.removeEventListener('loadedmetadata', put);
      el.removeEventListener('timeupdate', round);
    };
  }, [from, to]);
  useEffect(() => {
    const el = video.current;
    if (playing) void el?.play().catch(() => {});
    else el?.pause();
  }, [playing, src]);
  return <video ref={video} src={src} poster={poster} muted loop playsInline preload="auto" aria-label={label} className="absolute inset-0 size-full object-cover object-top portrait:object-(--look)" style={{ '--look': `${phone} 0%` } as CSSProperties} />;
}

/** Two lengths of time, drawn to the same scale. The short one is over before the long one has begun. */
export function Race({ t, days, every, long, short, part }: { t: number; days: number; every: number; long: string; short: string; part: number }) {
  const at = Math.min(days, Math.floor(t * days) + 1);
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-6 lg:px-[9%]" role="img" aria-label={`${short}, against ${long}, to scale`}>
      <p className={`${serif} text-[2rem] leading-[1.05] tracking-[-0.02em] lg:text-[clamp(3rem,5.4vw,5.5rem)]`}>{short}</p>
      <div className="mt-5 h-12 bg-foreground lg:mt-7 lg:h-20" style={{ width: `max(3px, ${(part / days) * 100}%)` }} />
      <div className="mt-12 flex items-baseline justify-between gap-6 lg:mt-20">
        <p className={`${serif} text-[1.5rem] leading-[1.1] tracking-[-0.015em] text-muted-foreground lg:text-[2.25rem]`}>{long}</p>
        <p className="shrink-0 text-[14px] text-muted-foreground tabular-nums">Day {at}</p>
      </div>
      <div className="relative mt-4 h-12 lg:mt-5 lg:h-20">
        <div className={`${styles.hatched} h-full`} style={{ width: `${Math.max(0.4, t * 100)}%` }} />
      </div>
      <div className="relative mt-2 h-6 text-[12px] text-muted-foreground tabular-nums" aria-hidden="true">
        {Array.from({ length: days + 1 }, (_, i) => (
          <span key={i} className="absolute top-0 h-1.5 border-l border-foreground/40" style={{ left: `${(i / days) * 100}%` }}>
            {i > 0 && i % every === 0 && <span className="absolute top-2 -translate-x-1/2">{i}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}

/** One question as the language has it, and as the builder I designed does. */
export function Ask({ c }: { c: Ctl }) {
  const { production, reach } = c.now;
  return (
    <div className="absolute inset-0 grid max-lg:grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col justify-center border-foreground/15 px-6 py-6 max-lg:border-b lg:border-r lg:px-12">
        <pre className={`${living.code} !mt-0 lg:!text-[clamp(13px,1.4vw,21px)]`}>
          <span>
            <b>FIND</b> DataStore
          </span>
          <span data-off={!production || undefined}>
            <b>WITH</b> tag.pltfm_env = “production”
          </span>
          <span data-off={!reach || undefined}>
            {'  '}
            <b>THAT ALLOWS</b> AccessPolicy
          </span>
          <span data-off={!reach || undefined}>
            {'  '}(<b>THAT ASSIGNED</b> AccessRole)?
          </span>
        </pre>
      </div>
      <div className="texture-bg min-h-0 overflow-hidden p-4 lg:p-12" inert>
        <Fit w={430} h={400} most={1.7}>
          <div className="cs-page" style={{ padding: 0, margin: 0, maxWidth: 'none' }}>
            <div className="qb-query-demo">
              <div className="cs-native" style={{ position: 'static', transform: 'none' }}>
                <div className="q-query-builder">
                  <NativeBuilder queryStep={3} filterPhase={production ? 12 : -1} relation={reach} />
                </div>
              </div>
            </div>
          </div>
        </Fit>
      </div>
    </div>
  );
}

/** The whole street, walked. Drag it along, or move its hour. */
export function Walk({ c }: { c: Ctl }) {
  const from = useRef<{ x: number; walk: number } | null>(null);
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const l = lightAt(c.now.hour);
  const length = (h * 5200) / 592;
  const far = Math.max(1, length - w);
  return (
    <div
      ref={ref}
      data-own
      className="absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
      onPointerDown={e => {
        from.current = { x: e.clientX, walk: c.now.walk };
        e.currentTarget.setPointerCapture(e.pointerId);
        c.hold();
      }}
      onPointerMove={e => from.current && c.set({ walk: Math.max(0, Math.min(1, from.current.walk - (e.clientX - from.current.x) / far)) })}
      onPointerUp={() => void (from.current = null)}
      onPointerCancel={() => void (from.current = null)}
    >
      <div role="img" aria-label="A street of tiled houses in Lisbon" className="absolute inset-y-0 left-0" style={{ width: length, transform: `translateX(${-c.now.walk * far}px)` }}>
        {([[day, 1], [golden, l.gold], [dusk, l.blue], [night, l.dark]] as const).map(([src, o]) => (
          <img key={src} src={src} alt="" draggable={false} className="pointer-events-none absolute inset-0 size-full max-w-none" style={{ opacity: o }} />
        ))}
      </div>
    </div>
  );
}

/** The engine, filling the stage. It follows the pointer, and sets itself in type for as long as it's pressed. */
export function Engine({ c }: { c: Ctl }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const ink = useInk(dark) ?? undefined;
  return (
    <div
      ref={root}
      data-own
      className="absolute inset-0 cursor-crosshair touch-none select-none"
      onPointerDown={e => {
        e.currentTarget.setPointerCapture(e.pointerId);
        c.set({ letters: true });
      }}
      onPointerUp={() => c.set({ letters: false })}
      onPointerCancel={() => c.set({ letters: false })}
    >
      <PatternCanvas pattern={c.now.pattern} seed={c.now.seed} theme={dark ? 'dark' : 'light'} colors={ink} mode={c.now.letters ? 'ascii' : 'standard'} settings={{ scale: c.now.scale, weight: c.now.weight }} motion={!c.still} label="Generative art, drawn live" />
    </div>
  );
}

const years = [2026, 2025, 2024, 2023, 2022];
const through = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  return (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 31557600000;
};
export const monthOf = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Unknown Arts: everything he's written to run along, and the way on to what it all comes down to. */
export function WritingPage({ c, art }: { c: Ctl; art: () => void }) {
  const way = `${link} cursor-pointer whitespace-nowrap`;
  return (
    <div className="mx-auto max-w-(--sheet) px-6 sm:px-10 lg:px-12">
      <section className="relative h-[calc(100dvh-52px-72px)] min-h-[520px]">
        <ReadingRoom c={c} />
      </section>
      <p className="flex flex-wrap gap-x-7 gap-y-2 pt-2 text-[16px] text-muted-foreground">
        <a href={`https://itspatmorgan.com/writing/${everyEssay[c.now.essay].slug}`} className={link}>Read this one →</a>
        {everyEssay[c.now.essay].pattern && <button type="button" onClick={art} className={way}>Play with its art →</button>}
        <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-1`}>Join 7,700+ readers <Out /></a>
      </p>
      <section className="pt-24 lg:pt-36">
        <button type="button" onClick={() => c.visit('principles')} className="group block w-full cursor-pointer text-left">
          <span className={`${serif} block max-w-[20ch] text-[2.25rem] leading-[1.05] font-[380] tracking-[-0.02em] text-balance lg:text-[clamp(3rem,5vw,4.75rem)]`}>It all comes down to 50 principles, so I drew them</span>
          <span className="mt-10 grid grid-cols-3 gap-4 lg:mt-14 lg:grid-cols-6 lg:gap-6">
            {[7, 10, 31, 32, 41, 49].map(i => (
              <Sheet key={i} i={i} t={0.8} className="w-full border border-foreground/20 p-2 text-(--pen)" />
            ))}
          </span>
          <span className="mt-8 inline-block text-[17px] underline decoration-foreground/30 underline-offset-4 group-hover:decoration-foreground">See all 50 →</span>
        </button>
      </section>
    </div>
  );
}

/** A mark for everything he's written, on the day it came out. Running along it picks one out. `picks` stand taller than the rest. */
export function EssayTimeline({ c, picks }: { c: Ctl; picks?: number[] }) {
  const rows = useMemo(() => years.map(y => everyEssay.map((x, i) => ({ ...x, i })).filter(x => x.date.startsWith(String(y)))), []);
  return (
    <div role="group" aria-label="Every essay, by date" className="shrink-0" data-own>
      {rows.map((row, y) => (
        <div key={years[y]} className="relative ml-11 h-7 border-t border-foreground/15 lg:ml-14 lg:h-9">
          <span className="absolute top-1 -left-11 text-[12px] text-muted-foreground tabular-nums lg:-left-14">{years[y]}</span>
          {row.map(x => (
            <button
              key={x.slug}
              type="button"
              tabIndex={x.i === c.now.essay ? 0 : -1}
              aria-label={x.title}
              aria-pressed={x.i === c.now.essay}
              onPointerEnter={p => p.pointerType === 'mouse' && c.set({ essay: x.i })}
              onClick={() => c.set({ essay: x.i })}
              onKeyDown={k => {
                const by = { ArrowLeft: 1, ArrowRight: -1 }[k.key];
                if (!by) return;
                k.preventDefault();
                k.stopPropagation();
                c.set({ essay: Math.max(0, Math.min(everyEssay.length - 1, c.now.essay + by)) });
              }}
              className="group absolute inset-y-0 w-[9px] -translate-x-1/2 cursor-pointer"
              style={{ left: `${through(x.date) * 100}%` }}
            >
              <i className={`absolute bottom-0 left-1/2 -translate-x-1/2 bg-(--pen) ${x.i === c.now.essay ? 'h-[calc(100%+6px)] w-[3px]' : picks?.includes(x.i) ? 'h-[88%] w-[2px]' : 'h-[58%] w-px opacity-55'}`} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Everything he's written, a mark for each on the day it came out, and the one that's picked out set large. */
export function ReadingRoom({ c }: { c: Ctl }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const ink = useInk(dark) ?? undefined;
  const e = everyEssay[c.now.essay];
  return (
    <div ref={root} className="absolute inset-0 flex flex-col justify-between gap-6 pt-8 pb-5 lg:pt-12">
      <div className="flex min-h-0 flex-1 items-start gap-10 lg:gap-16">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted-foreground tabular-nums lg:text-[15px]">{monthOf(e.date)}</p>
          <a href={`https://itspatmorgan.com/writing/${e.slug}`} className="group block">
            <h3 className={`${serif} mt-3 max-w-[24ch] text-[2.25rem] leading-[1.05] font-[380] tracking-[-0.02em] text-balance decoration-foreground/30 decoration-1 underline-offset-[0.12em] group-hover:underline lg:text-[clamp(2.25rem,4vw,4.5rem)]`}>{e.title}</h3>
          </a>
          <p className={`${serif} mt-4 max-w-[44ch] text-[1.0625rem] leading-snug text-pretty text-muted-foreground italic lg:mt-6 lg:text-[1.375rem]`}>{e.about}</p>
        </div>
        {e.pattern && (
          <div className="relative mr-3 aspect-[4/5] w-[clamp(170px,18vw,290px)] shrink-0 max-lg:hidden">
            <Cast hatch="ruled" />
            <div className="relative size-full border border-foreground/20 bg-background">
              <PatternCanvas pattern={e.pattern} seed={e.seed} theme={dark ? 'dark' : 'light'} colors={ink} motion={false} pointer={false} />
            </div>
          </div>
        )}
      </div>
      <EssayTimeline c={c} />
    </div>
  );
}

const FIRST = 2012;
const NOW = 2026.97;
const span = (years: string) => {
  const [a, b] = years.split('–');
  return [Number(a), b === 'Now' ? NOW : Number(b) + 1] as const;
};
const place = (y: number) => `${((y - FIRST) / (2027 - FIRST)) * 100}%`;

/** Every room he's worked in, on one line of years, with the writing alongside. */
export function Rooms({ year, onYear }: { year: number; onYear: (y: number) => void }) {
  const over = [...roles].find(r => span(r.years)[0] <= year && year < span(r.years)[1])?.company;
  return (
    <div className="absolute inset-0 flex flex-col justify-center">
      <div
        className="relative touch-pan-y"
        onPointerMove={e => {
          const box = e.currentTarget.getBoundingClientRect();
          const at = FIRST + Math.floor(((e.clientX - box.left) / box.width) * (2027 - FIRST));
          if (at !== year) onYear(at);
        }}
      >
        <i aria-hidden="true" className="absolute -top-8 -bottom-2 bg-foreground/[0.07] transition-[left] duration-300 motion-reduce:transition-none" style={{ left: place(year), width: place(FIRST + 1) }} />
        {Array.from({ length: 15 }, (_, i) => FIRST + i).map(y => (
          <span key={y} aria-hidden="true" className="absolute -top-8 -bottom-2 border-l border-foreground/10 text-[12px] text-muted-foreground tabular-nums" style={{ left: place(y) }}>
            <span className={`absolute -top-1 left-1 ${y % 2 ? 'max-lg:hidden' : ''}`}>{y}</span>
          </span>
        ))}
        <ol className="relative flex flex-col gap-3 pt-4 lg:gap-4">
          {[...roles].reverse().map((r, i) => {
            const [a, b] = span(r.years);
            const late = i > 2;
            return (
              <li key={r.company} className="relative h-12 lg:h-[clamp(44px,8vh,66px)]">
                <div className={`${over === r.company ? 'bg-(--mark)' : styles.hatched} absolute inset-y-0 transition-colors`} style={{ left: place(a), width: `${((b - a) / (2027 - FIRST)) * 100}%` }} />
                <p className={`absolute inset-y-0 flex flex-col justify-center px-3 leading-tight whitespace-nowrap ${late ? 'items-end text-right' : ''}`} style={late ? { right: `calc(100% - ${place(a)})` } : { left: place(b) }}>
                  <span className={`${serif} text-[1.0625rem] lg:text-[1.5rem]`}>{r.role}</span>
                  <span className="text-[12px] text-muted-foreground lg:text-[14px]">{r.company}</span>
                </p>
              </li>
            );
          })}
          <li className="relative mt-3 h-9">
            {everyEssay.map(e => (
              <i key={e.slug} className="absolute inset-y-0 w-px bg-(--pen)" style={{ left: place(Number(e.date.slice(0, 4)) + through(e.date)) }} />
            ))}
            <p className="absolute inset-y-0 flex flex-col items-end justify-center px-3 text-right leading-tight whitespace-nowrap" style={{ right: `calc(100% - ${place(2022.08)})` }}>
              <span className={`${serif} text-[1.0625rem] lg:text-[1.5rem]`}>Writer</span>
              <span className="text-[12px] text-muted-foreground lg:text-[14px]">A line for every essay</span>
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
}

/** A recording he's in. It plays here, once it's asked to. */
export function Talk({ c, image, alt, video, href }: { c: Ctl; image: string; alt: string; video?: string; href: string }) {
  const [on, setOn] = useState(false);
  const frame = 'relative aspect-video max-h-full w-full overflow-hidden border border-foreground/20 bg-black';
  return (
    <div className="absolute inset-0 grid place-items-center" data-own>
      {video && on ? (
        <div className={frame}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`} title={alt} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 size-full" />
        </div>
      ) : video ? (
        <button
          type="button"
          aria-label="Play the interview here"
          className={`${frame} group cursor-pointer`}
          onClick={() => {
            c.hold();
            setOn(true);
          }}
        >
          <img src={image} alt={alt} className="size-full object-cover" />
          <span className="absolute bottom-5 left-5 flex items-center gap-2.5 bg-background px-4 py-2.5 text-[15px] text-foreground transition-transform group-hover:scale-[1.03]">
            <svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true">
              <path d="M0 0v13l11-6.5z" fill="currentColor" />
            </svg>
            Watch here
          </span>
        </button>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`${frame} group`}>
          <img src={image} alt={alt} className="size-full object-cover" />
          <span className="absolute top-5 right-5 flex items-center gap-2 bg-background px-4 py-2.5 text-[15px] text-foreground">
            Watch on Maven <Out />
          </span>
        </a>
      )}
    </div>
  );
}

const braille: Record<string, string> = { a: '1', b: '12', c: '14', d: '145', e: '15', f: '124', g: '1245', h: '125', i: '24', j: '245', k: '13', l: '123', m: '134', n: '1345', o: '135', p: '1234', q: '12345', r: '1235', s: '234', t: '2345', u: '136', v: '1236', w: '2456', x: '1346', y: '13456', z: '1356' };
export const letterOf = (dots: string) => Object.entries(braille).find(([, d]) => d === dots)?.[0];
export const dotsOf = (letter: string) => braille[letter] ?? '';

/** The mark, large enough to press. Six pixels, and every letter is some of them. */
export function Cell({ c }: { c: Ctl }) {
  const letter = letterOf(c.now.dots);
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[12%]" data-own>
      <div className="grid grid-cols-2 gap-[min(2.6vh,4vw)]">
        {['1', '4', '2', '5', '3', '6'].map(d => {
          const on = c.now.dots.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={`Dot ${d}`}
              onClick={() => c.set({ dots: [...(on ? c.now.dots.replace(d, '') : c.now.dots + d)].sort().join('') })}
              className={`size-[min(17vh,21vw)] cursor-pointer rounded-[12%] transition-[background-color,scale] duration-300 active:scale-90 ${on ? 'bg-foreground' : 'bg-foreground/[0.07] hover:bg-foreground/15'}`}
            />
          );
        })}
      </div>
      <p aria-live="polite" className={`${serif} w-[1.2ch] text-center text-[min(44vh,30vw)] leading-none font-[380] ${letter ? '' : 'opacity-15'}`}>
        {letter ?? '?'}
      </p>
    </div>
  );
}

/** How to reach him, at the end of his story. */
