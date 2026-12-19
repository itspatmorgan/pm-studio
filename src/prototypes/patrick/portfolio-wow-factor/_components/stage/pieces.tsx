import { useEffect, useRef, useState, type ReactNode } from 'react';
import { PatternCanvas } from '@/systems/website/components/pattern-engine';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { social } from '@/systems/website/components/site-shell';
import { useDark } from '@/systems/website/components/theme-hooks';
import { serif } from '../book';
import { epigraph, hero } from '../content';
import { stills } from '../experiments';
import { link } from '../grid';
import { clock, lightAt, skyAt } from '../living/figures';
import { Portrait } from '../portrait';
import wow from '../wow.module.css';
import portrait from '../../assets/about/portrait.jpg';
import backyard from '../../assets/community/backyard-host.jpg';
import evening from '../../assets/community/night-gathering.jpg';
import park from '../../assets/community/park-group-selfie.jpg';
import patio from '../../assets/community/patio-selfie.jpg';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import studioDark from '../../hosted-media/studio-tour-dark.mp4';
import studioDarkStill from '../../hosted-media/studio-tour-dark.jpg';
import studio from '../../hosted-media/studio-tour.mp4';
import studioStill from '../../hosted-media/studio-tour.jpg';
import { everyEssay } from './essays';
import { dotsOf } from './scenes';

// What lies on the table. Each is the thing itself at rest, square to the others, and stirs when it's pointed at. The work has the
// middle, what he's made on his own has the right and the foot, and who he is has the left.

export type Place = { x: number; y: number; w: number; h: number };
export type Piece = {
  id: string;
  /** Its film. Without one it's only to look at. */
  film?: string;
  tag?: string;
  /** The width it's drawn at. */
  native: number;
  bare?: boolean;
  /** `across` is how far along it the pointer is, 0 to 1, or null when nothing's pointing at it. */
  show: (on: boolean, across: number | null) => ReactNode;
  /** What's said of it while the pointer runs along it. */
  says?: (across: number) => string;
};

const hourAt = (across: number) => 6 + across * 16;
/** The newest is on top, so running along it goes back in time. */
const essayAt = (across: number) => everyEssay.length - 1 - Math.round(across * (everyEssay.length - 1));

/** A project's own card. It plays its moment again when it's pointed at. */
function Work({ slug, on }: { slug: string; on: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (on) ref.current?.dispatchEvent(new MouseEvent('mouseenter'));
  }, [on]);
  return (
    <div ref={ref} data-project-card className="texture-bg relative size-full overflow-hidden">
      <ProjectVisual slug={slug} />
    </div>
  );
}

function Studio({ on }: { on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  useEffect(() => {
    if (on) void ref.current?.play().catch(() => {});
    else ref.current?.pause();
  }, [on]);
  return (
    <div ref={root} className="size-full">
      <video ref={ref} key={String(dark)} src={dark ? studioDark : studio} poster={dark ? studioDarkStill : studioStill} muted loop playsInline preload="none" aria-label="Design Studio" className="size-full object-cover object-left-top" />
    </div>
  );
}

function Engine({ on }: { on: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const dark = useDark(ref);
  return (
    <div ref={ref} className="relative size-full overflow-hidden">
      <img src={stills[`../hosted-media/patterns/harmonograph-${dark ? 'dark' : 'light'}.webp`]} alt="A drawing by the Pattern Engine" className="absolute inset-0 size-full object-cover" />
      {on && (
        <div className="absolute inset-0 bg-background">
          <PatternCanvas pattern="harmonograph" seed={164} theme={dark ? 'dark' : 'light'} fps={30} />
        </div>
      )}
    </div>
  );
}

const firstYear = 2022;
const thisYear = Number(everyEssay[everyEssay.length - 1].date.slice(0, 4));
/** Where an essay falls on its year's line. */
const dayOf = (date: string) => (Date.parse(date) - Date.parse(`${date.slice(0, 4)}-01-01`)) / (366 * 864e5);
const ticks = everyEssay.map(e => ({ x: dayOf(e.date) * 163, y: (thisYear - Number(e.date.slice(0, 4))) * 11 }));
const cover = everyEssay.findIndex(e => e.slug === 'the-rhythm-of-creative-progress');

/** The essays as a stack of covers, each with the art that was drawn for it, over a line for every one he's written. Run along
 * it and the stack flips back through them all. */
function Stack({ across }: { across: number | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const dark = useDark(ref);
  const at = across === null ? cover : essayAt(across);
  const e = everyEssay[at];
  const under = [3, 2, 1];
  return (
    <div ref={ref} className="relative size-full">
      {under.map(i => (
        <div key={i} className={`${wow.frame} absolute inset-0 bg-background transition-transform duration-500`} style={{ transform: across === null ? `translate(${i * 3}px, ${i * 3}px)` : `translate(${i * 3}px, ${i * 3}px) rotate(${i * (0.6 + across)}deg)` }} />
      ))}
      <div className={`${wow.frame} absolute inset-0 flex flex-col bg-background`}>
        <div className="relative h-[164px] shrink-0 overflow-hidden border-b border-foreground/15">
          {/* The earliest ones came before the engine. They get a drawing from it all the same. */}
          <PatternCanvas pattern={e.pattern ?? 'contours'} seed={e.seed ?? at + 1} theme={dark ? 'dark' : 'light'} motion={false} pointer={false} />
        </div>
        <p className={`${serif} min-h-0 flex-1 overflow-hidden px-5 pt-3.5 leading-[1.08] tracking-[-0.015em] text-balance`} style={{ fontSize: e.title.length > 52 ? 16 : e.title.length > 34 ? 19 : 25 }}>
          {e.title}
        </p>
        <svg viewBox={`0 0 163 ${(thisYear - firstYear + 1) * 11}`} className="mx-5 mb-4 block shrink-0 overflow-visible" aria-hidden="true">
          {ticks.map((t, i) => (
            <path key={i} d={`M${t.x} ${t.y + (i === at ? 0 : 3)}v${i === at ? 10 : 6}`} stroke="currentColor" strokeWidth={i === at ? 2.2 : 0.6} opacity={i === at ? 1 : 0.5} />
          ))}
        </svg>
      </div>
    </div>
  );
}

/** The street, at golden hour. Run along it and the day goes by. */
function Street({ across }: { across: number | null }) {
  const l = across === null ? { gold: 1, blue: 0, dark: 0 } : lightAt(hourAt(across));
  return (
    <div className="relative size-full overflow-hidden">
      {([[day, 1], [golden, l.gold], [dusk, l.blue], [night, l.dark]] as const).map(([src, o], i) => (
        <img key={src} src={src} alt={i ? '' : 'A street of tiled houses in Lisbon'} className="absolute top-0 left-0 h-full w-auto max-w-none transition-opacity duration-300" style={{ opacity: o, transform: 'translateX(-21%)' }} />
      ))}
    </div>
  );
}

const spelled = 'patrick';
/** The mark at rest is his initial. Pointed at, it goes on and spells the rest. */
function Mark({ on }: { on: boolean }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!on || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const next = window.setInterval(() => setAt(i => (i + 1) % spelled.length), 560);
    return () => {
      window.clearInterval(next);
      setAt(0);
    };
  }, [on]);
  const dots = dotsOf(spelled[at]);
  return (
    <div className={`${wow.dots} grid size-full place-items-center`}>
      <svg viewBox="0 0 12 19" className="h-[52%]" role="img" aria-label="Four pixels, the letter P in braille">
        {['1', '2', '3', '4', '5', '6'].map((d, i) => (
          <rect key={d} x={i > 2 ? 7 : 0} y={(i % 3) * 7} width="5" height="5" rx="0.6" fill="currentColor" className="transition-[opacity,scale] duration-300" style={{ transformBox: 'fill-box', transformOrigin: 'center', opacity: dots.includes(d) ? 1 : on ? 0.1 : 0, scale: dots.includes(d) ? '1' : '0.6' }} />
        ))}
      </svg>
    </div>
  );
}

const gatherings = [
  { src: backyard, alt: 'A backyard conversation circle' },
  { src: evening, alt: 'An evening gathering in Los Angeles' },
  { src: patio, alt: 'A small gathering around a patio table' },
  { src: park, alt: 'A creative picnic in Los Angeles' },
];
const gatheringAt = (across: number) => Math.min(gatherings.length - 1, Math.floor(across * gatherings.length));
/** People he's brought together, drawn in line like his portrait. Run along them for each gathering, as it was. */
function Photos({ across }: { across: number | null }) {
  const at = across === null ? 0 : gatheringAt(across);
  return (
    <div className="relative size-full overflow-hidden">
      <Portrait src={gatherings[0].src} alt={gatherings[0].alt} fine shown={across !== null} className="h-full" />
      {gatherings.map(
        (g, i) => i > 0 && <img key={g.src} src={g.src} alt="" className="absolute inset-0 size-full object-cover transition-opacity duration-300" style={{ opacity: i === at ? 1 : 0 }} />,
      )}
    </div>
  );
}

export const ways = [['Email', 'mailto:pm@itspatmorgan.com'], ['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const;

export const pieces: Piece[] = [
  {
    id: 'name',
    native: 317,
   
    bare: true,
    show: () => (
      <div className={`${serif} flex size-full flex-col justify-between`}>
        <h1 className={`text-[49px] -ml-[0.03em] leading-[0.9] font-[380] tracking-[-0.025em] whitespace-nowrap`}>Patrick Morgan</h1>
        <p className={`text-[19px] leading-none text-muted-foreground italic`}>A staff product designer {hero.headlineTail}</p>
      </div>
    ),
  },
  { id: 'sublime-agents', film: 'sublime-agents', tag: 'AI agent for email security', native: 547, show: on => <Work slug="sublime-agents" on={on} /> },
  { id: 'design-studio', film: 'design-studio', tag: 'Prototyping at Sublime', native: 464, show: on => <Work slug="design-studio" on={on} /> },
  { id: 'query-language', film: 'query-language', tag: 'Visual query builder', native: 464, show: on => <Work slug="query-language" on={on} /> },
  { id: 'expansion', film: 'expansion', tag: 'Bot defense product', native: 464, show: on => <Work slug="expansion" on={on} /> },
  { id: 'studio', film: 'studio', tag: 'Design Studio', native: 432, show: on => <Studio on={on} /> },
  { id: 'rua', film: 'rua', tag: 'Rua dos Azulejos', native: 370, show: (_on, across) => <Street across={across} />, says: x => `${clock(hourAt(x))}, and ${skyAt(hourAt(x))}.` },
  { id: 'patterns', film: 'patterns', tag: 'Pattern Engine', native: 240, show: on => <Engine on={on} /> },
  { id: 'writing', film: 'writing', tag: 'Unknown Arts', native: 203, bare: true, show: (_on, across) => <Stack across={across} />, says: x => `Essay ${essayAt(x) + 1} of ${everyEssay.length}` },
  { id: 'mark', film: 'mark', tag: 'Pixel Mark', native: 110, show: on => <Mark on={on} /> },
  { id: 'portrait', film: 'portrait', native: 190, show: on => <Portrait shown={on} src={portrait} alt="Patrick Morgan" className="h-full" /> },
  {
    id: 'epigraph',
    film: 'portrait',
    native: 110,
    bare: true,
    show: () => (
      <blockquote className="flex size-full flex-col justify-end">
        <p className={`${serif} text-[20px] leading-[1.14] tracking-[-0.01em] italic`}>{epigraph.english}</p>
        <footer className="mt-2.5 text-[11px] leading-[1.3] text-muted-foreground">{epigraph.source}</footer>
      </blockquote>
    ),
  },
  { id: 'community', film: 'community', tag: 'Showing up', native: 317, show: (_on, across) => <Photos across={across} />, says: x => `${gatherings[gatheringAt(x)].alt}.` },
  {
    id: 'contact',
    native: 317,
   
    bare: true,
    show: () => (
      <ul className={`${serif} flex size-full items-end justify-between text-[17px] leading-none`}>
        {ways.map(([name, href]) => (
          <li key={name}>
            <a href={href} className={link} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
              {name}
            </a>
          </li>
        ))}
      </ul>
    ),
  },
];

export const groups = [
  { id: 'work', name: 'Work', pieces: ['sublime-agents', 'design-studio', 'query-language', 'expansion'] },
  { id: 'open', name: 'Design Studio', pieces: ['studio'] },
  { id: 'own', name: 'Projects', pieces: ['rua', 'patterns', 'mark'] },
  { id: 'words', name: 'Writing', pieces: ['writing'] },
  { id: 'me', name: 'About', pieces: ['portrait', 'epigraph', 'community'] },
];

/** Where things lie on the desk. `y` is where a piece starts, under its name. */
export const desk: { w: number; h: number; places: Record<string, Place> } = {
  w: 1440,
  h: 800,
  places: {
    name: { x: 44, y: 40, w: 317, h: 82 },
    portrait: { x: 44, y: 160, w: 173, h: 216 },
    epigraph: { x: 241, y: 160, w: 120, h: 216 },
    community: { x: 44, y: 426, w: 317, h: 282 },
    contact: { x: 44, y: 736, w: 317, h: 28 },
    'sublime-agents': { x: 389, y: 66, w: 547, h: 310 },
    studio: { x: 964, y: 66, w: 432, h: 310 },
    'design-studio': { x: 389, y: 426, w: 240, h: 136 },
    'query-language': { x: 657, y: 426, w: 240, h: 136 },
    expansion: { x: 925, y: 426, w: 240, h: 136 },
    writing: { x: 1193, y: 426, w: 203, h: 338 },
    rua: { x: 389, y: 612, w: 370, h: 152 },
    patterns: { x: 787, y: 612, w: 240, h: 152 },
    mark: { x: 1055, y: 612, w: 110, h: 152 },
  },
};
