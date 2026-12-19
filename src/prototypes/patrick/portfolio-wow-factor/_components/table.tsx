import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { social } from '@/systems/website/components/site-shell';
import { useDark } from '@/systems/website/components/theme-hooks';
import { Art } from './art';
import { serif, STUDIO } from './book';
import { Loop } from './clip';
import { epigraph, featured, features, hero } from './content';
import { drawings, stills } from './experiments';
import { link, Out } from './grid';
import { Knoll } from './knoll';
import { useMark } from './mark';
import { Portrait } from './portrait';
import { projects } from './projects';
import { lights, RUA, Wall } from './rua';
import styles from './wow.module.css';
import portrait from '../assets/about/portrait.jpg';
import film from '../hosted-media/rua.mp4';
import filmStill from '../hosted-media/rua.jpg';

// What lies on the drafting table, and where. Each part is drawn at its own `native` width and laid on the table smaller, so
// coming closer brings it to full size rather than enlarging it. One gap separates everything, and edges line up.

const SITE = 'https://itspatmorgan.com';

export type Place = { x: number; y: number; w: number; h: number };
export type Info = { title: string; says: string; go?: { label: string; href: string; out?: boolean } };
export type Part = {
  id: string;
  /** Its name over it on the table. */
  tag?: string;
  /** The width it's drawn at, and on a phone if that differs. */
  native: number;
  narrow?: number;
  /** Straight on the table, with no sheet under it. */
  bare?: boolean;
  /** What the title block says about it. Without this it's only to look at. */
  info?: Info;
  show: (narrow: boolean, open: boolean) => ReactNode;
};

/** A project's own card, which plays as you come to it. */
function Card({ slug }: { slug: string }) {
  return (
    <div className="texture-bg relative size-full overflow-hidden">
      <ProjectVisual slug={slug} />
    </div>
  );
}

function Street() {
  return (
    <div className="flex size-full flex-col justify-between">
      <Loop src={film} poster={filmStill} label="Rua dos Azulejos, in use" className="aspect-[16/10] object-cover" />
      <div role="img" aria-label="The whole street, from day at its left end to night at its right" className="flex">
        {lights.map(l => (
          <img key={l.name} src={l.src} alt="" className="block min-w-0" style={{ flex: `${l.houses} 1 0`, aspectRatio: `${l.houses} / 592` }} />
        ))}
      </div>
    </div>
  );
}

function Drawings({ narrow }: { narrow: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  return (
    <div ref={root} className={`grid size-full gap-3.5 ${narrow ? 'grid-cols-2 grid-rows-4' : 'grid-cols-4 grid-rows-2'}`}>
      {drawings.map(d => (
        <div key={d.pattern} className={`${styles.frame} relative overflow-hidden`}>
          <img src={stills[`../hosted-media/patterns/${d.pattern}-${dark ? 'dark' : 'light'}.webp`]} alt={`A ${d.name.toLowerCase()} drawing`} className="absolute inset-0 size-full object-cover" />
        </div>
      ))}
    </div>
  );
}

/** Eight essays. The engine draws at the size it's seen at, and only looks again when its box changes, so once the camera
 * has arrived each box gives up a hair's width and the art is drawn again, sharp. */
function Essays({ narrow, open }: { narrow: boolean; open: boolean }) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setNear(open), 900);
    return () => window.clearTimeout(t);
  }, [open]);
  return (
    <div className={`grid size-full gap-x-5 gap-y-4 ${narrow ? 'grid-cols-2 grid-rows-4' : 'grid-cols-4 grid-rows-2'}`}>
      {featured.map(e => (
        <Essay key={e.slug} essay={e} near={near} />
      ))}
    </div>
  );
}

function Essay({ essay, near }: { essay: (typeof featured)[number]; near: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <a href={`${SITE}/writing/${essay.slug}`} className="group flex min-h-0 flex-col" onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}>
      <span className={`${styles.frame} relative block min-h-0 flex-1 overflow-hidden`}>
        <span className="absolute inset-0" style={{ right: near ? 0.5 : 0 }}>
          <Art visual={{ pattern: essay.pattern, seed: essay.seed }} motion={on} fps={30} />
        </span>
      </span>
      <span className={`${styles.newsreader} mt-2 block h-[2.5em] text-[12.5px] leading-[1.25] text-balance decoration-foreground/40 underline-offset-2 group-hover:underline`}>{essay.title}</span>
    </a>
  );
}

function Mark() {
  return <div className={`${styles.dots} size-full`}>{useMark('h-full').drawing}</div>;
}

function Plate() {
  // The plate is a little taller or shorter than its place by a few pixels, so it's centered in it.
  return (
    <div className="flex size-full items-center">
      <div className="w-full">
        <Knoll />
      </div>
    </div>
  );
}

const contacts = [
  ['Email', 'mailto:pm@itspatmorgan.com'],
  ['LinkedIn', social.linkedin],
  ['X', social.x],
  ['GitHub', social.github],
  ['Substack', social.newsletter],
] as const;

export const parts: Part[] = [
  {
    id: 'name',
    native: 397,
    narrow: 270,
    bare: true,
    show: narrow => (
      <div className={`${serif} flex size-full flex-col justify-between`}>
        <p className={`${narrow ? 'text-[38px]' : 'text-[60px]'} -ml-[0.03em] leading-[0.9] font-[380] tracking-[-0.025em] whitespace-nowrap`}>Patrick Morgan</p>
        <p className={`${narrow ? 'text-[15px]' : 'text-[21px]'} leading-none text-muted-foreground italic`}>A staff product designer {hero.headlineTail}</p>
      </div>
    ),
  },
  {
    id: 'portrait',
    native: 220,
    narrow: 90,
    info: { title: 'Patrick Morgan', says: 'I design AI agents that stop email attacks, and I build my own tools and products.', go: { label: 'About me', href: `${SITE}/about` } },
    show: () => <Portrait src={portrait} alt="Patrick Morgan" className="h-full" />,
  },
  {
    id: 'epigraph',
    native: 205,
    bare: true,
    show: () => (
      <blockquote className="flex size-full flex-col justify-end">
        <p className={`${serif} text-[23px] leading-[1.12] tracking-[-0.01em] italic`}>{epigraph.english}</p>
        <footer className="mt-2.5 text-[11px] leading-none text-muted-foreground">{epigraph.source}</footer>
      </blockquote>
    ),
  },
  ...projects.map(p => ({
    id: p.slug,
    tag: p.name,
    native: 464,
    info: { title: p.name, says: p.says, go: { label: 'Case study', href: `${SITE}/work/${p.slug}` } },
    show: () => <Card slug={p.slug} />,
  })),
  {
    id: 'studio',
    tag: 'Design Studio',
    native: 1040,
    info: { title: 'Design Studio', says: 'An open-source studio for prototyping, with every part of the work in one place.', go: { label: 'Explore', href: `${SITE}/design-studio` } },
    show: () => <Plate />,
  },
  {
    id: 'rua',
    tag: 'Rua dos Azulejos',
    native: 680,
    bare: true,
    info: { title: 'Rua dos Azulejos', says: 'An interactive street in Lisbon, where the light and weather follow the real city.', go: { label: 'Visit', href: `${RUA}/k7m4p9r2v5w8x3z6` } },
    show: () => <Street />,
  },
  {
    id: 'patterns',
    tag: 'Pattern Engine',
    native: 560,
    narrow: 240,
    bare: true,
    info: { title: 'Pattern Engine', says: 'A generative art engine I designed and built. It draws an original piece for every essay on my site.', go: { label: 'Open it', href: `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx` } },
    show: narrow => <Drawings narrow={narrow} />,
  },
  {
    id: 'mark',
    tag: 'Pixel Mark',
    native: 420,
    narrow: 240,
    info: { title: 'Pixel Mark', says: 'An identity I designed from four pixels: the letter P in braille.', go: { label: 'See it', href: `${SITE}/lab/pixel-mark` } },
    show: () => <Mark />,
  },
  {
    id: 'tiles',
    tag: 'Azulejos',
    native: 400,
    narrow: 240,
    info: { title: 'Seven traditions of tile', says: 'Tile a house in any of them, or lift a tile off the street’s walls to read its history.', go: { label: 'Visit', href: `${RUA}/k7m4p9r2v5w8x3z6` } },
    show: () => <Wall />,
  },
  {
    id: 'writing',
    tag: 'Unknown Arts',
    native: 680,
    narrow: 340,
    bare: true,
    info: { title: 'Unknown Arts', says: 'My newsletter on design, craft and AI, for 7,700+ readers.', go: { label: 'Subscribe', href: social.newsletter, out: true } },
    show: (narrow, open) => <Essays narrow={narrow} open={open} />,
  },
  {
    id: 'interviews',
    tag: 'Interviews and features',
    native: 360,
    bare: true,
    info: { title: 'Interviews and features', says: 'Conversations about Design Studio and how I work.' },
    show: () => (
      <ul className="flex size-full flex-col justify-between">
        {features.map(f => (
          <li key={f.href} className="flex-1 border-t border-foreground/20 last:border-b">
            <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex h-full items-center justify-between gap-2">
              <span className={`${styles.newsreader} text-[15px] group-hover:text-muted-foreground`}>{f.title}</span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                {f.sub}
                <Out size={12} />
              </span>
            </a>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: 'contact',
    tag: 'Contact',
    native: 360,
    info: { title: 'Say hello', says: 'Email is the best way to reach me.', go: { label: 'Email me', href: 'mailto:pm@itspatmorgan.com' } },
    show: () => (
      <ul className={`${styles.newsreader} flex size-full flex-wrap content-center items-center justify-center gap-x-5 gap-y-1 text-[18px]`}>
        {contacts.map(([name, href]) => (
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

export const groups: (Info & { id: string; name: string; parts: string[] })[] = [
  { id: 'work', name: 'Work', title: 'Work', says: 'Four products I designed, from AI agents to query languages.', parts: projects.map(p => p.slug), go: { label: 'All work', href: `${SITE}/work` } },
  { id: 'open', name: 'Studio', title: 'Design Studio', says: '', parts: ['studio'] },
  { id: 'own', name: 'Projects', title: 'Independent projects', says: 'Products I designed and built myself, from start to finish.', parts: ['rua', 'patterns', 'mark', 'tiles'], go: { label: 'All projects', href: STUDIO } },
  { id: 'words', name: 'Writing', title: 'Writing', says: '', parts: ['writing'] },
];

const four = projects.map(p => p.slug);
/** Where things lie on each table. `y` is where a part starts, under its name. */
export const tables: Record<'desk' | 'phone', { w: number; h: number; places: Record<string, Place> }> = {
  desk: {
    w: 1440,
    h: 824,
    places: {
      name: { x: 44, y: 44, w: 397, h: 92 },
      portrait: { x: 44, y: 172, w: 164, h: 205 },
      epigraph: { x: 236, y: 172, w: 205, h: 205 },
      [four[0]]: { x: 469, y: 66, w: 232, h: 130.5 },
      [four[1]]: { x: 729, y: 66, w: 232, h: 130.5 },
      [four[2]]: { x: 469, y: 246.5, w: 232, h: 130.5 },
      [four[3]]: { x: 729, y: 246.5, w: 232, h: 130.5 },
      studio: { x: 989, y: 66, w: 407, h: 311 },
      rua: { x: 44, y: 427, w: 460, h: 353 },
      patterns: { x: 532, y: 427, w: 350, h: 170 },
      mark: { x: 532, y: 647, w: 189, h: 133 },
      tiles: { x: 749, y: 647, w: 133, h: 133 },
      writing: { x: 910, y: 427, w: 486, h: 250 },
      interviews: { x: 910, y: 727, w: 229, h: 53 },
      contact: { x: 1167, y: 727, w: 229, h: 53 },
    },
  },
  phone: {
    w: 390,
    h: 733,
    places: {
      name: { x: 16, y: 18, w: 270, h: 54 },
      portrait: { x: 329, y: 16, w: 45, h: 56 },
      [four[0]]: { x: 16, y: 106, w: 172, h: 97 },
      [four[1]]: { x: 202, y: 106, w: 172, h: 97 },
      [four[2]]: { x: 16, y: 235, w: 172, h: 97 },
      [four[3]]: { x: 202, y: 235, w: 172, h: 97 },
      studio: { x: 16, y: 364, w: 172, h: 131 },
      rua: { x: 16, y: 527, w: 172, h: 131 },
      writing: { x: 202, y: 364, w: 74, h: 180 },
      patterns: { x: 290, y: 364, w: 84, h: 180 },
      mark: { x: 202, y: 574, w: 74, h: 84 },
      tiles: { x: 290, y: 574, w: 84, h: 84 },
      interviews: { x: 16, y: 690, w: 172, h: 28 },
      contact: { x: 202, y: 690, w: 172, h: 28 },
    },
  },
};
