/** @studio-id dkmrnt5b6trzswyt */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { social } from '@/systems/website/components/site-shell';
import { SQUARE } from './_components/chrome';
import { about, epigraph, hero, newsletter, studioUrl, work, workYears } from './_components/content';
import { GatherMark, Highlight } from './_components/marks';
import { demos, TopBar, UAMark, type Demo } from './_components/chrome';
import { DemoStage } from './_components/work';
import { InkTurn, type InkTurnHandle } from './_components/ink';
import { Timeline } from './_components/timeline';
import ruaPoster from './assets/live/rua.webp';
import studioPoster from './assets/live/studio.webp';
import styles from './_components/wow.module.css';

// The book, taken further: the homepage as a well-made technical book. Every page is a different kind of page, so
// the eye has something new at each turn: a cover with a living plate, a contents page, plates of the work (one
// crop-marked with a large numeral, one inverted and full-bleed, two on facing pages), the mark drawn as a
// construction, the Pattern Engine as small multiples, the path as one sentence and a chart, the epigraph, and a
// colophon. Running heads and folios frame each page, and a quiet bar at the bottom says where you are.

const serif = `${styles.newsreader} ${styles.balance}`;
const measure = 'mx-auto w-full max-w-[1120px] px-6 sm:px-10';

function useInView<T extends Element>(ref: RefObject<T | null>, margin = '0px 0px -20% 0px') {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOn(true);
        seen.disconnect();
      },
      { rootMargin: margin },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [ref, margin]);
  return on;
}

/** Settles onto the page the first time it comes into view. */
function Settle({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, '0px');
  return (
    <div ref={ref} data-on={on} style={style} className={`${styles.settle} ${className}`}>
      {children}
    </div>
  );
}

/** A printer's crop marks at the four corners of a figure. */
function CropMarks({ inverse = false }: { inverse?: boolean }) {
  const line = inverse ? 'bg-background/40' : 'bg-foreground/35';
  const corner = (pos: string, h: string, v: string) => (
    <span key={pos} className={`pointer-events-none absolute ${pos}`} aria-hidden="true">
      <span className={`absolute h-px w-4 ${line} ${h}`} />
      <span className={`absolute h-4 w-px ${line} ${v}`} />
    </span>
  );
  return (
    <>
      {corner('-top-3 -left-3', 'top-3 -left-2', '-top-2 left-3')}
      {corner('-top-3 -right-3', 'top-3 -right-2', '-top-2 right-3')}
      {corner('-bottom-3 -left-3', 'bottom-3 -left-2', '-bottom-2 left-3')}
      {corner('-bottom-3 -right-3', 'bottom-3 -right-2', '-bottom-2 right-3')}
    </>
  );
}

const plates = demos.map((demo, i) => ({ demo, n: ['I', 'III', 'IV', 'V'][i], w: work.find(x => x.slug === demo.slug)! }));

/** A plate's caption: its numeral, title, where and when, and the way into the case study. */
function PlateCaption({ plate, inverse = false }: { plate: (typeof plates)[number]; inverse?: boolean }) {
  const muted = inverse ? 'text-background/60' : 'text-muted-foreground';
  return (
    <figcaption className={`mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 ${styles.newsreader}`}>
      <span className="text-[1.0625rem]">
        <span className="italic">Plate {plate.n}.</span> {plate.w.title}.
      </span>
      <span className={`text-[14px] ${muted}`}>
        {plate.w.company}, {workYears[plate.w.slug]} ·{' '}
        <a href={`https://itspatmorgan.com/work/${plate.w.slug}`} className="underline decoration-current/30 underline-offset-[3px] hover:decoration-current">
          the case study
        </a>
      </span>
    </figcaption>
  );
}

/** The four-pixel mark drawn as a construction: the six-dot braille cell, the four dots that spell P, and its measures. */
function MarkConstruction() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, '0px');
  const dots: [number, number, boolean, number][] = [
    [10.5, 7, true, 1],
    [10.5, 14, true, 2],
    [10.5, 21, true, 3],
    [17.5, 7, true, 4],
    [17.5, 14, false, 5],
    [17.5, 21, false, 6],
  ];
  const s = 12; // one unit of the 28-unit mark, in drawing units
  const ox = 140;
  const oy = 40;
  const X = (u: number) => ox + u * s;
  const Y = (u: number) => oy + u * s;
  return (
    <div ref={ref} data-on={on} className={`${styles.draw} mx-auto w-full max-w-[720px]`}>
      <svg viewBox="0 0 616 440" className="w-full text-foreground" role="img" aria-label="The mark drawn as a construction: a 28-unit square, a six-dot braille cell, and four filled squares at positions 1, 2, 3 and 4, which spell P.">
        <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
          {/* The tile. */}
          <rect data-draw pathLength={1} x={X(0)} y={Y(0)} width={28 * s} height={28 * s} rx={6.2 * s} opacity="0.5" />
          {/* The cell's axes. */}
          {[10.5, 17.5].map(u => (
            <line key={`v${u}`} data-draw pathLength={1} x1={X(u)} y1={Y(-1.5)} x2={X(u)} y2={Y(29.5)} strokeDasharray="1" opacity="0.25" />
          ))}
          {[7, 14, 21].map(u => (
            <line key={`h${u}`} data-draw pathLength={1} x1={X(-1.5)} y1={Y(u)} x2={X(29.5)} y2={Y(u)} strokeDasharray="1" opacity="0.25" />
          ))}
          {/* Every position of the cell, as a circle. */}
          {dots.map(([cx, cy, , n]) => (
            <circle key={n} data-draw pathLength={1} cx={X(cx)} cy={Y(cy)} r={3.2 * s} opacity="0.35" />
          ))}
          {/* Measures: a square's side, the step between squares, and the tile. */}
          <g opacity="0.7">
            <line data-draw pathLength={1} x1={X(8)} y1={Y(-3)} x2={X(13)} y2={Y(-3)} />
            <line data-draw pathLength={1} x1={X(13)} y1={Y(-3)} x2={X(20)} y2={Y(-3)} />
            <line data-draw pathLength={1} x1={X(30.5)} y1={Y(0)} x2={X(30.5)} y2={Y(28)} />
          </g>
        </g>
        <g fill="currentColor">
          {dots
            .filter(([, , filled]) => filled)
            .map(([cx, cy, , n]) => (
              <rect key={n} data-fill x={X(cx - 2.5)} y={Y(cy - 2.5)} width={5 * s} height={5 * s} rx={0.6 * s} />
            ))}
        </g>
        <g className={styles.newsreader} fontSize="15" fill="currentColor">
          {dots.map(([cx, cy, filled, n]) => (
            <text key={n} data-fill x={X(cx) + (cx < 14 ? -4.6 * s : 4 * s)} y={Y(cy) + 5} textAnchor={cx < 14 ? 'end' : 'start'} opacity={filled ? 1 : 0.45} fontStyle="italic">
              {n}
            </text>
          ))}
          <text data-fill x={X(10.5)} y={Y(-4)} textAnchor="middle" fontSize="13" opacity="0.7">5</text>
          <text data-fill x={X(16.5)} y={Y(-4)} textAnchor="middle" fontSize="13" opacity="0.7">7</text>
          <text data-fill x={X(31.5)} y={Y(14) + 4} fontSize="13" opacity="0.7">28</text>
        </g>
      </svg>
    </div>
  );
}

const multiples = [
  { pattern: 'subdivision', seed: 31, name: 'Subdivision' },
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'attractor-3d', seed: 12, name: '3D attractor' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'field', seed: 7, name: 'Field' },
  { pattern: 'ripples', seed: 21, name: 'Ripples' },
  { pattern: 'cracks', seed: 52, name: 'Cracks' },
  { pattern: 'contours', seed: 9, name: 'Contours' },
] as const;

function Multiple({ pattern, seed, name, index }: { pattern: string; seed: number; name: string; index: number }) {
  const [on, setOn] = useState(false);
  return (
    <figure onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}>
      <div className="relative aspect-square overflow-hidden border border-foreground/15">
        <PatternArt visual={{ pattern, seed }} motion={on} fps={30} />
      </div>
      <figcaption className="mt-2 flex items-baseline justify-between text-[12px] text-muted-foreground">
        <span className={`${styles.newsreader} text-[13px] italic`}>
          {String.fromCharCode(97 + index)}. {name}
        </span>
        <span className="font-mono text-[10px]">seed {seed}</span>
      </figcaption>
    </figure>
  );
}

function FacingPlate({ plate }: { plate: (typeof plates)[number] }) {
  return (
    <Settle className="mx-auto w-full" style={{ maxWidth: 'calc(100svh - 330px)' }}>
      <figure>
        <div className="relative">
          <CropMarks />
          <div className="overflow-hidden border border-foreground/15">
            <DemoStage demo={plate.demo as Demo} format={SQUARE} />
          </div>
        </div>
        <PlateCaption plate={plate} />
      </figure>
    </Settle>
  );
}



/** A live window onto something running in Studio: its poster until it loads, then the real thing, which you step
 * into to use (so the page keeps turning until you do). */
function LiveWindow({ src, poster, label, enter, aspect = '16 / 10', inverse = false }: { src: string; poster: string; label: string; enter: string; aspect?: string; inverse?: boolean }) {
  const [inside, setInside] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative" style={{ aspectRatio: aspect }}>
      <CropMarks inverse={inverse} />
      <div className={`absolute inset-0 overflow-hidden ${inverse ? '' : 'border border-foreground/15'}`}>
        <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
        <iframe src={src} title={label} loading="lazy" onLoad={() => setLoaded(true)} className={`absolute inset-0 size-full border-0 transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${inside ? '' : 'pointer-events-none'}`} />
        {!inside && (
          <button type="button" onClick={() => setInside(true)} className="absolute inset-0 flex items-end justify-end p-4 sm:p-5" aria-label={enter}>
            <span className="rounded-full bg-black/55 px-3.5 py-1.5 text-[13px] text-white backdrop-blur-sm transition-colors hover:bg-black/70">{enter} →</span>
          </button>
        )}
        {inside && (
          <button type="button" onClick={() => setInside(false)} className="absolute top-3 right-3 rounded-full bg-black/55 px-3 py-1 text-[12px] text-white backdrop-blur-sm hover:bg-black/70">
            Back to the book
          </button>
        )}
      </div>
    </div>
  );
}

/** A live window as large as the page allows. */
function LivePlate({ n, title, note, children, ratio = 1.6 }: { n?: string; title: string; note: ReactNode; children: ReactNode; ratio?: number }) {
  return (
    <Settle className="mx-auto w-full" style={{ maxWidth: `calc((100svh - 300px) * ${ratio})` }}>
      <figure>
        {children}
        <figcaption className={`mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 ${styles.newsreader}`}>
          <span className="text-[1.0625rem]">
            {n && <span className="italic">Plate {n}. </span>}
            {title}
          </span>
          <span className="max-w-[46ch] text-[14px] opacity-70">{note}</span>
        </figcaption>
      </figure>
    </Settle>
  );
}

const STUDIO = 'https://studio.itspatmorgan.com';

/** A wide plate, as large as the page allows without leaving it. */
function WidePlate({ plate, inverse = false }: { plate: (typeof plates)[number]; inverse?: boolean }) {
  return (
    <Settle className="mx-auto w-full" style={{ maxWidth: 'calc((100svh - 300px) * 1.6667)' }}>
      <figure>
        <div className="relative">
          <CropMarks inverse={inverse} />
          <div className={`overflow-hidden ${inverse ? '' : 'border border-foreground/15'}`}>
            <DemoStage demo={plate.demo} />
          </div>
        </div>
        <PlateCaption plate={plate} inverse={inverse} />
      </figure>
    </Settle>
  );
}

type BookPage = { head: string; folio: string; title?: string; inverse?: boolean; body: (go: (index: number) => void) => ReactNode };

const [pivots, energy] = about.rooms.split('following the energy');

const pages: BookPage[] = [
  {
    head: 'Cover',
    folio: 'i',
    body: () => (
      <div className={`${measure} flex h-full flex-col justify-between gap-8`}>
        <div>
          <h1 className={`${serif} text-[3.25rem] leading-[0.95] font-[360] tracking-[-0.025em] sm:text-[6rem]`}>Patrick Morgan</h1>
          <p className={`${serif} mt-3 text-[1.5rem] text-muted-foreground italic sm:text-[2.1rem]`}>A designer {hero.headlineTail}</p>
        </div>
        <div className="relative min-h-0 flex-1">
          <CropMarks />
          <div className="absolute inset-0 overflow-hidden border border-foreground/15">
            <PatternArt visual={{ pattern: 'subdivision', seed: 31 }} fps={30} />
          </div>
        </div>
        <div className="flex items-baseline justify-between text-[13px] text-muted-foreground">
          <span className={`${styles.newsreader} italic`}>Los Angeles</span>
          <span className="font-mono text-[11px]">Turn the page →</span>
        </div>
      </div>
    ),
  },
  {
    head: 'Contents',
    folio: 'ii',
    body: go => (
      <nav aria-label="Contents" className={`${measure} max-w-[820px]`}>
        <ol>
          {[
            { n: 'I', title: plates[0].w.title, at: 2 },
            { n: 'II', title: 'Rua dos Azulejos, a street in Lisbon', at: 3 },
            { n: '', title: 'The mark, constructed', at: 4 },
            { n: 'III', title: plates[1].w.title, at: 5 },
            { n: 'IV, V', title: `${plates[2].w.title}, and ${plates[3].w.title.toLowerCase()}`, at: 6 },
            { n: '', title: 'Eight of sixteen patterns', at: 7 },
            { n: '', title: 'The workshop', at: 8 },
            { n: '', title: 'A pathless path', at: 9 },
            { n: '', title: 'Unknown arts', at: 10 },
            { n: '', title: 'Colophon', at: 11 },
          ].map(c => (
            <li key={c.at}>
              <button type="button" onClick={() => go(c.at)} className="group flex w-full items-baseline gap-3 py-2 text-left sm:py-2.5">
                <span className={`${styles.newsreader} w-14 shrink-0 text-[15px] text-muted-foreground italic`}>{c.n}</span>
                <span className={`${styles.newsreader} text-[1.125rem] leading-snug transition-colors group-hover:text-muted-foreground sm:text-[1.5rem]`}>{c.title}</span>
                <span className="min-w-6 flex-1 -translate-y-[5px] border-b border-dotted border-foreground/30" aria-hidden="true" />
                <span className="shrink-0 font-mono text-[12px] text-muted-foreground">{pages[c.at].folio}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    ),
  },
  {
    head: 'Plates',
    folio: '1',
    title: 'Plate I',
    body: () => (
      <div className={`${measure} grid items-start gap-4 md:grid-cols-[100px_1fr] md:gap-8`}>
        <p className={`${styles.newsreader} text-[4rem] leading-none font-[300] text-muted-foreground/50 md:text-[7rem]`} aria-hidden="true">
          I
        </p>
        <WidePlate plate={plates[0]} />
      </div>
    ),
  },
  {
    head: 'Plates',
    folio: '2',
    title: 'Plate II',
    inverse: true,
    body: () => (
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-10">
        <LivePlate n="II" title="Rua dos Azulejos." note="A street in Lisbon where every house wears a different Portuguese tile tradition. Walk along it, lift a tile off a wall, and design a house of your own.">
          <LiveWindow inverse src={`${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6`} poster={ruaPoster} label="Rua dos Azulejos, live" enter="Walk the street" />
        </LivePlate>
      </div>
    ),
  },
  {
    head: 'The mark, constructed',
    folio: '3',
    body: () => (
      <div className={`${measure} flex flex-col items-center text-center`}>
        <div className="w-full" style={{ maxWidth: 'calc((100svh - 330px) * 1.4)' }}>
          <MarkConstruction />
        </div>
        <p className={`${serif} mt-6 max-w-[30ch] text-[1.25rem] leading-snug sm:text-[1.5rem]`}>
          The mark is the letter P in braille: <Highlight>positions 1, 2, 3 and 4</Highlight> of a six-dot cell.
        </p>
      </div>
    ),
  },
  {
    head: 'Plates',
    folio: '4',
    title: 'Plate III',
    body: () => (
      <div className={measure}>
        <WidePlate plate={plates[1]} />
      </div>
    ),
  },
  {
    head: 'Plates',
    folio: '5',
    title: 'Plates IV and V',
    body: () => (
      <div className={`${measure} grid items-start gap-12 md:grid-cols-2 md:gap-12`}>
        <FacingPlate plate={plates[2]} />
        <FacingPlate plate={plates[3]} />
      </div>
    ),
  },
  {
    head: 'The Pattern Engine',
    folio: '6',
    body: () => (
      <div className={`${measure} max-w-[1000px]`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-6">
          {multiples.map((m, i) => (
            <Multiple key={m.name} {...m} index={i} />
          ))}
        </div>
        <p className={`${styles.newsreader} mt-8 max-w-[52ch] text-[15px] leading-relaxed text-muted-foreground`}>
          <span className="text-foreground italic">Figure 6.</span> Eight of the sixteen patterns in the Pattern Engine, which draws the art for every Unknown Arts essay. Each moves when you rest on it.{' '}
          <a href={studioUrl} target="_blank" rel="noopener" className="text-foreground underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground">
            Open it in Studio ↗
          </a>
        </p>
      </div>
    ),
  },
  {
    head: 'The workshop',
    folio: '7',
    body: () => (
      <div className={measure}>
        <LivePlate title="PM Studio, my own Design Studio, where everything in this book was made." note="Prototypes, visuals and the tools behind them, open to wander." ratio={1.6}>
          <LiveWindow src={`${STUDIO}/`} poster={studioPoster} label="PM Studio, live" enter="Step into the studio" />
        </LivePlate>
      </div>
    ),
  },
  {
    head: 'A pathless path',
    folio: '8',
    body: () => (
      <div className={measure}>
        <blockquote className={`${serif} max-w-[26ch] text-[1.75rem] leading-[1.15] tracking-[-0.015em] sm:text-[2.6rem]`}>
          {pivots}
          <Highlight>following the energy{energy}</Highlight>
        </blockquote>
        <Timeline className="mt-16" />
        <p className={`${styles.newsreader} mt-6 text-[15px] text-muted-foreground`}>
          <span className="text-foreground italic">Figure 8.</span> From brand strategy to code to product design.
        </p>
      </div>
    ),
  },
  {
    head: 'Unknown arts',
    folio: '9',
    body: () => (
      <div className={`${measure} flex flex-col items-center text-center`}>
        <p className={`${serif} max-w-[20ch] text-[2rem] leading-[1.1] italic sm:text-[3.25rem]`} lang="la">
          {epigraph.latin}
        </p>
        <p className={`${serif} mt-6 text-[1.125rem] text-muted-foreground sm:text-[1.25rem]`}>{epigraph.english}</p>
        <p className="mt-2 font-mono text-[11px] text-muted-foreground">{epigraph.source}</p>
        <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="mt-12 inline-flex flex-wrap items-center justify-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
          <UAMark className="size-5 rounded-[4px]" />
          <span className={`${styles.newsreader} ${styles.wordmark} text-[15px] whitespace-nowrap text-foreground`}>{newsletter.name}</span>
          <span>· {newsletter.stats} ↗</span>
        </a>
      </div>
    ),
  },
  {
    head: 'Colophon',
    folio: '10',
    body: () => (
      <div className={`${measure} flex flex-col items-center text-center`}>
        <GatherMark className="h-12 w-[30px]" />
        <p className={`${serif} mt-10 max-w-[34ch] text-[1.125rem] leading-relaxed sm:text-[1.25rem]`}>
          Set in Newsreader and Geist. The plates are the products themselves, rebuilt in code and playing live; the patterns are drawn by the Pattern Engine; the whole was made in Design Studio.
        </p>
        <div className="mt-10 flex gap-6 text-[13px] text-muted-foreground">
          <a href="mailto:pm@itspatmorgan.com" className="transition-colors hover:text-foreground">Email</a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">LinkedIn</a>
          <a href={social.x} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">X</a>
          <a href={studioUrl} target="_blank" rel="noopener" className="transition-colors hover:text-foreground">Playground ↗</a>
        </div>
        <p className="mt-10 text-xs text-muted-foreground">© {new Date().getFullYear()} Patrick Morgan</p>
      </div>
    ),
  },
];

/** Whether an element inside the page can still scroll that way, so a gesture scrolls it rather than turning. */
function canScroll(target: EventTarget | null, dy: number) {
  for (let el = target as HTMLElement | null; el && !el.dataset?.book; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}

export default function BookExpanded() {
  const [index, setIndex] = useState(0);
  const ink = useRef<InkTurnHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const quietUntil = useRef(0);
  const at = useRef(0);
  at.current = index;

  const go = useCallback((next: number) => {
    const to = Math.max(0, Math.min(pages.length - 1, next));
    if (busy.current || to === at.current) return;
    busy.current = true;
    ink.current?.play(to > at.current ? 1 : -1, () => setIndex(to)).then(() => {
      busy.current = false;
      quietUntil.current = Math.max(quietUntil.current, performance.now() + 250);
    }) ?? (setIndex(to), (busy.current = false));
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let sum = 0;
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      if (canScroll(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      // A trackpad keeps sending a fling after the turn; wait for it to go quiet before the next one.
      if (busy.current || now < quietUntil.current) {
        quietUntil.current = Math.max(quietUntil.current, now + 220);
        sum = 0;
        return;
      }
      if (now - last > 180) sum = 0;
      last = now;
      sum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(sum) > 40) {
        go(at.current + (sum > 0 ? 1 : -1));
        sum = 0;
      }
    };
    let touch: { x: number; y: number } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const dx = touch.x - e.changedTouches[0].clientX;
      const dy = touch.y - e.changedTouches[0].clientY;
      touch = null;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(d) < 50 || canScroll(e.target, d)) return;
      go(at.current + (d > 0 ? 1 : -1));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return;
      const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
      if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(pages.length - 1);
      else if (next) go(at.current + next);
      else return;
      e.preventDefault();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [go]);

  const page = pages[index];
  const muted = page.inverse ? 'text-background/55' : 'text-muted-foreground';
  return (
    <div ref={root} data-book="true" className={`relative h-[100svh] overflow-hidden transition-colors duration-0 ${page.inverse ? 'bg-foreground text-background' : 'bg-background text-foreground'}`}>
      <TopBar inverse={page.inverse} className={`${measure} absolute inset-x-0 top-0 z-20 py-5`} />

      {/* The page you're on. Only it is drawn, so its figures draw in each time you arrive. */}
      <div key={index} className="absolute inset-0 flex flex-col pt-[68px] pb-[52px]">
        <div className={`${measure} pt-2 text-[13px] ${muted}`}>
          <span className={`${styles.newsreader} italic`}>{page.title ?? page.head}</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto py-6">{page.body(go)}</div>
      </div>

      {/* Where you are, and the way on: the book's line, the page's folio, and turns either way. */}
      <div className={`absolute inset-x-0 bottom-0 z-20 ${muted}`}>
        <div className={`${measure} flex items-center justify-between gap-4 py-3 text-[12px]`}>
          <span className={`${styles.newsreader} hidden text-[13px] italic sm:inline`}>Patrick Morgan, a designer {hero.headlineTail}</span>
          <span className="flex items-center gap-1">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous page" className="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:text-current disabled:opacity-30">
              ←
            </button>
            <span className="w-16 text-center font-mono text-[11px] tabular-nums">
              {page.folio} <span className="opacity-50">/ {pages[pages.length - 1].folio}</span>
            </span>
            <button type="button" onClick={() => go(index + 1)} disabled={index === pages.length - 1} aria-label="Next page" className="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:text-current disabled:opacity-30">
              →
            </button>
          </span>
        </div>
      </div>

      <InkTurn ref={ink} />
    </div>
  );
}
