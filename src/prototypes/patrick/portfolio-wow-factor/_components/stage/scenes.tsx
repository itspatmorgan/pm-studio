import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { NativeBuilder } from '@/systems/website/components/query-builder';
import { social } from '@/systems/website/components/site-shell';
import { RuleCode, ruleName } from '@/systems/website/components/sublime';
import { useDark } from '@/systems/website/components/theme-hooks';
import { serif } from '../book';
import { roles } from '../content';
import { Out } from '../grid';
import { lightAt, Limit } from '../living/figures';
import living from '../living/living.module.css';
import { ATTACKS, judge, Sieve } from '../living/sieve';
import { start } from '../living/words';
import { Portrait } from '../portrait';
import wow from '../wow.module.css';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import { Computer } from './computer';
import { everyEssay, principles } from './essays';
import type { Ctl } from './knobs';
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

/** The rule as the product shows it, beside what it would do to two weeks of email. */
export function RuleBench({ c }: { c: Ctl }) {
  const reading = { ...start, ...c.now, bar: 99, ruled: 'open' as const };
  const { caught, wrong, right } = judge(reading);
  const score = (
    <dl className="flex gap-8 text-[13px] text-muted-foreground lg:gap-12">
      {[
        [`${caught}/${ATTACKS}`, 'attacks stopped'],
        [wrong, 'good emails with them'],
        [`${right}%`, 'right'],
      ].map(([n, what]) => (
        <div key={what} className="flex flex-col-reverse justify-end gap-1">
          <dt>{what}</dt>
          <dd className={`${serif} text-[2rem] leading-none text-foreground tabular-nums lg:text-[2.75rem]`}>{n}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <div className="absolute inset-0 grid gap-6 p-6 max-lg:grid-rows-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="texture-bg -m-6 mr-0 overflow-hidden p-6 max-lg:hidden lg:p-10">
        <Fit w={560} h={520} most={1.25}>
          <div className="cs-page sb" style={{ padding: 0, margin: 0, maxWidth: 'none' }}>
            <div className="cs-native" style={{ position: 'static', transform: 'none' }}>
              <div className={`${styles.rule} sb-page`} data-qr={c.now.qr} data-payroll={c.now.payroll} style={{ '--days': c.now.days, padding: 28, borderRadius: 16, background: 'var(--cs-card)', boxShadow: '0 0 0 12px var(--cs-ring), var(--cs-drop)' } as CSSProperties}>
                <p className="sb-body" style={{ fontWeight: 600 }}>
                  ADÉ Recommended Rule
                </p>
                <p className="sb-body" style={{ marginTop: 4, marginBottom: 18 }}>
                  {ruleName}
                </p>
                <RuleCode />
              </div>
            </div>
          </div>
        </Fit>
      </div>
      <div className={`${styles.ruled} flex min-h-0 flex-col gap-6 lg:px-8 lg:py-4`}>
        {score}
        <div className="min-h-0 flex-1">
          <Fit w={c.phone ? 342 : 640} h={c.phone ? 390 : 560} most={1.3}>
            <Sieve reading={reading} />
          </Fit>
        </div>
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

export function Threshold({ c }: { c: Ctl }) {
  return (
    <div className={`${styles.ruled} absolute inset-0 p-6 lg:p-14`}>
      <Fit w={c.phone ? 342 : 820} h={c.phone ? 250 : 220} most={2.2}>
        <Limit limit={c.now.limit} block={c.now.block} />
      </Fit>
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
      <PatternCanvas pattern={c.now.pattern} seed={c.now.seed} theme={dark ? 'dark' : 'light'} mode={c.now.letters ? 'ascii' : 'standard'} settings={{ scale: c.now.scale, weight: c.now.weight }} motion={!c.still} label="Generative art, drawn live" />
    </div>
  );
}

const years = [2026, 2025, 2024, 2023, 2022];
const through = (date: string) => {
  const d = new Date(`${date}T12:00:00Z`);
  return (d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1)) / 31557600000;
};
const monthOf = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

/** Unknown Arts, to look through at your own pace: everything he's written, then the principles that run through it. */
export function WritingPage({ c, children }: { c: Ctl; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-5 lg:px-12">
      <section className="relative h-[calc(100dvh-52px-230px)] min-h-[480px]">
        <ReadingRoom c={c} />
      </section>
      <p className={`${serif} text-[1.1875rem] text-muted-foreground lg:text-[1.375rem]`}>{children}</p>
      <article className="mt-12 grid gap-x-16 gap-y-8 border-t border-foreground/25 pt-8 pb-32 lg:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pt-12">
        <header className="self-start lg:sticky lg:top-12">
          <h3 className={`${serif} text-[2.5rem] leading-[1.03] font-[380] tracking-[-0.025em] text-balance lg:text-[3.5rem]`}>50 Principles of Unknown Arts</h3>
          <p className={`${serif} mt-4 text-[1.1875rem] leading-snug text-muted-foreground italic`}>The ones I keep coming back to.</p>
        </header>
        {/* His own essay, copied from his site into this prototype. */}
        <div className={styles.essay} dangerouslySetInnerHTML={{ __html: principles }} />
      </article>
    </div>
  );
}

/** Everything he's written, a mark for each on the day it came out, and the one that's picked out set large. */
export function ReadingRoom({ c }: { c: Ctl }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const e = everyEssay[c.now.essay];
  const rows = useMemo(() => years.map(y => everyEssay.map((x, i) => ({ ...x, i })).filter(x => x.date.startsWith(String(y)))), []);
  return (
    <div ref={root} className="absolute inset-0 flex flex-col justify-between gap-6 pt-8 pb-5 lg:pt-12">
      <div className="flex min-h-0 flex-1 items-start gap-10 lg:gap-16">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted-foreground tabular-nums lg:text-[15px]">{monthOf(e.date)}</p>
          <a href={`https://itspatmorgan.com/writing/${e.slug}`} className="group block">
            <h3 className={`${serif} mt-3 max-w-[24ch] text-[2.25rem] leading-[1.02] font-[380] tracking-[-0.025em] text-balance decoration-foreground/30 decoration-1 underline-offset-[0.12em] group-hover:underline lg:text-[clamp(2.25rem,4vw,4.5rem)]`}>{e.title}</h3>
          </a>
          <p className={`${serif} mt-4 max-w-[44ch] text-[1.0625rem] leading-snug text-pretty text-muted-foreground italic lg:mt-6 lg:text-[1.375rem]`}>{e.about}</p>
        </div>
        {e.pattern && (
          <div className="aspect-[4/5] w-[clamp(170px,18vw,290px)] shrink-0 border border-foreground/20 max-lg:hidden">
            <PatternCanvas pattern={e.pattern} seed={e.seed} theme={dark ? 'dark' : 'light'} motion={false} pointer={false} />
          </div>
        )}
      </div>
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
                <i className={`absolute bottom-0 left-1/2 -translate-x-1/2 bg-foreground ${x.i === c.now.essay ? 'h-[calc(100%+6px)] w-[3px]' : 'h-[58%] w-px opacity-55'}`} />
              </button>
            ))}
          </div>
        ))}
      </div>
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
export function Rooms() {
  const [over, setOver] = useState<string | null>(null);
  const said = roles.find(r => r.company === over);
  return (
    <div className="absolute inset-0 flex flex-col justify-center">
      <div className="relative">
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
              <li key={r.company} className="relative h-12 lg:h-[clamp(44px,8vh,66px)]" onPointerEnter={() => setOver(r.company)} onPointerLeave={() => setOver(null)}>
                <div className={`${over === r.company ? 'bg-foreground' : styles.hatched} absolute inset-y-0 transition-colors`} style={{ left: place(a), width: `${((b - a) / (2027 - FIRST)) * 100}%` }} />
                <p className={`absolute inset-y-0 flex flex-col justify-center px-3 leading-tight whitespace-nowrap ${late ? 'items-end text-right' : ''}`} style={late ? { right: `calc(100% - ${place(a)})` } : { left: place(b) }}>
                  <span className={`${serif} text-[1.0625rem] lg:text-[1.5rem]`}>{r.role}</span>
                  <span className="text-[12px] text-muted-foreground lg:text-[14px]">{r.company}</span>
                </p>
              </li>
            );
          })}
          <li className="relative mt-3 h-9">
            {everyEssay.map(e => (
              <i key={e.slug} className="absolute inset-y-0 w-px bg-foreground/60" style={{ left: place(Number(e.date.slice(0, 4)) + through(e.date)) }} />
            ))}
            <p className="absolute inset-y-0 flex flex-col items-end justify-center px-3 text-right leading-tight whitespace-nowrap" style={{ right: `calc(100% - ${place(2022.08)})` }}>
              <span className={`${serif} text-[1.0625rem] lg:text-[1.5rem]`}>Writer</span>
              <span className="text-[12px] text-muted-foreground lg:text-[14px]">A line for every essay</span>
            </p>
          </li>
        </ol>
        <p className="mt-8 h-6 text-[15px] text-muted-foreground max-lg:hidden">{said?.line}</p>
      </div>
    </div>
  );
}

/** Four gatherings in the line his portrait is drawn in, each turning into the photo it was as the film reaches it. */
export function Prints({ c, shots }: { c: Ctl; shots: { src: string; alt: string }[] }) {
  return (
    <div className="absolute inset-0 grid auto-rows-fr gap-3 p-5 sm:grid-cols-2 lg:gap-6 lg:px-12 lg:py-10" data-own>
      {shots.map((s, i) => (
        <div key={s.src} className={`${wow.frame} relative min-h-0 overflow-hidden`}>
          <Portrait src={s.src} alt={s.alt} fine shown={c.now.seen > i} className="h-full" />
        </div>
      ))}
    </div>
  );
}

/** A recording he's in. It plays here, once it's asked to. */
export function Talk({ c, image, alt, video, href }: { c: Ctl; image: string; alt: string; video?: string; href: string }) {
  const [on, setOn] = useState(false);
  const frame = 'relative aspect-video max-h-full w-full max-w-[calc((100dvh-220px)*16/9)] overflow-hidden border border-foreground/20 bg-black';
  return (
    <div className="texture-bg absolute inset-0 grid place-items-center p-6 lg:p-12" data-own>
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
export function Hello() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center" data-own>
      <a href="mailto:pm@itspatmorgan.com" className={`${serif} w-fit text-[clamp(1.75rem,7vw,7rem)] leading-none font-[380] tracking-[-0.03em] decoration-foreground/30 decoration-1 underline-offset-[0.12em] hover:underline`}>
        pm@itspatmorgan.com
      </a>
      <ul className={`${serif} mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[1.25rem] lg:mt-12 lg:gap-x-12 lg:text-[2rem]`}>
        {([['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const).map(([name, href]) => (
          <li key={name}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 decoration-foreground/30 decoration-1 underline-offset-[6px] hover:underline">
              {name}
              <Out size={20} className="text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
