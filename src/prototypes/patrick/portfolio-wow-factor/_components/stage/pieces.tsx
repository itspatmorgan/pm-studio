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
import park from '../../assets/community/park-group-selfie.jpg';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import studioDark from '../../hosted-media/studio-dark.mp4';
import studioDarkStill from '../../hosted-media/studio-dark.jpg';
import studio from '../../hosted-media/studio.mp4';
import studioStill from '../../hosted-media/studio.jpg';
import { everyEssay } from './essays';
import { dotsOf } from './scenes';
import styles from './stage.module.css';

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
  /** What the bar says while the pointer runs along it. */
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

const covers = ['Build a Design OS', 'AI Needs a Plan', 'Curate Your Context'];
/** A stack of essays. Run along it and it flips, like a flipbook, through every one he's written. */
function Stack({ across }: { across: number | null }) {
  const on = across !== null;
  const title = on ? everyEssay[essayAt(across)].title : 'The Rhythm of Creative Progress';
  const size = title.length > 60 ? 19 : title.length > 38 ? 24 : 32;
  return (
    <div className="relative size-full">
      {covers.map((cover, i) => (
        <div key={cover} className={`${styles.issue} ${wow.frame} bg-background px-4 py-3.5`} style={{ top: i * 46, bottom: (3 - i) * 8, transform: on ? `translateY(${(i - 2.5) * 6}px) rotate(${(i - 1.5) * 1.8}deg)` : undefined }}>
          <p className={`${serif} text-[18px] leading-tight tracking-[-0.015em]`} style={{ whiteSpace: 'nowrap' }}>
            {cover}
          </p>
        </div>
      ))}
      <div className={`${styles.issue} ${wow.frame} flex flex-col justify-between overflow-hidden bg-background px-4 py-5`} style={{ top: 3 * 46, transform: on ? `rotate(${(across - 0.5) * 5}deg)` : undefined }}>
        <p className={`${serif} leading-[1.05] tracking-[-0.015em] text-balance`} style={{ fontSize: size }}>
          {title}
        </p>
        <p className="text-[12px] text-muted-foreground">Unknown Arts</p>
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

function Photos({ on }: { on: boolean }) {
  return (
    <div className="relative size-full">
      {[
        [backyard, 'A backyard conversation circle', 'left-0 top-0', on ? -4 : -1.5],
        [park, 'A creative picnic in Los Angeles', 'right-0 bottom-0', on ? 5 : 2],
      ].map(([src, alt, at, turn]) => (
        <div key={src} className={`absolute w-[60%] bg-white p-[5px] shadow-[0_1px_2px_rgb(45_28_12/0.18),0_8px_18px_-8px_rgb(45_28_12/0.4)] transition-transform duration-500 ${at}`} style={{ transform: `rotate(${turn}deg)` }}>
          <img src={src as string} alt={alt as string} className="block aspect-[3/2] w-full object-cover" />
        </div>
      ))}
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
  { id: 'writing', film: 'writing', tag: 'Unknown Arts', native: 203, bare: true, show: (_on, across) => <Stack across={across} />, says: x => `Essay ${essayAt(x) + 1} of ${everyEssay.length}.` },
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
  { id: 'community', film: 'community', tag: 'Showing up', native: 317, bare: true, show: on => <Photos on={on} /> },
  {
    id: 'contact',
    tag: 'Say hello',
    native: 317,
   
    bare: true,
    show: () => (
      <ul className={`${serif} flex size-full flex-wrap content-start gap-x-6 gap-y-2 border-t border-foreground/20 pt-4 text-[21px]`}>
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
  { id: 'work', name: 'Work', says: 'Four products, from AI agents to query languages.', pieces: ['sublime-agents', 'design-studio', 'query-language', 'expansion'] },
  { id: 'open', name: 'Design Studio', says: 'The studio I built for my team, rebuilt as open source for anyone.', pieces: ['studio'] },
  { id: 'own', name: 'Projects', says: 'Things I designed and built on my own, from start to finish.', pieces: ['rua', 'patterns', 'mark'] },
  { id: 'words', name: 'Writing', says: 'Essays on design, craft and AI, for 7,700+ readers.', pieces: ['writing'] },
  { id: 'me', name: 'About', says: 'Where I’m from, where I’ve worked, and who I make things with.', pieces: ['portrait', 'epigraph', 'community'] },
];

/** Where things lie on the desk. `y` is where a piece starts, under its name. */
export const desk: { w: number; h: number; places: Record<string, Place> } = {
  w: 1440,
  h: 800,
  places: {
    name: { x: 44, y: 40, w: 317, h: 82 },
    portrait: { x: 44, y: 160, w: 173, h: 216 },
    epigraph: { x: 241, y: 160, w: 120, h: 216 },
    community: { x: 44, y: 422, w: 317, h: 190 },
    contact: { x: 44, y: 672, w: 317, h: 92 },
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
