import type { ReactNode } from 'react';
import { FormatContext, type Format } from '@/systems/website/components/case-study';
import { Dashboards, RuleEditor, SignalChain } from '@/systems/website/components/expansion';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { QueryBuilderDemo, QueryNaturalLanguage, QuerySearchBlank } from '@/systems/website/components/query-builder';
import { social } from '@/systems/website/components/site-shell';
import { GalleryGrowth, Handoff, ScopeCheck } from '@/systems/website/components/studio-case';
import { AutoAccepted, AutomationConfig, JobReview } from '@/systems/website/components/sublime';
import { Art } from './art';
import { serif, STUDIO } from './book';
import { Loop } from './clip';
import { epigraph, featured, features, hero } from './content';
import type { Fill } from './divide';
import { drawings, stills } from './experiments';
import { link, Out } from './grid';
import { Knoll } from './knoll';
import { useMark } from './mark';
import { Portrait } from './portrait';
import { projects } from './projects';
import { House, lights, RUA, Wall } from './rua';
import type { Info } from './table';
import styles from './wow.module.css';
import portrait from '../assets/about/portrait.jpg';
import mixer from '../hosted-media/mixer.mp4';
import mixerStill from '../hosted-media/mixer.jpg';
import film from '../hosted-media/rua.mp4';
import filmStill from '../hosted-media/rua.jpg';
import studioFilm from '../hosted-media/studio.mp4';
import studioStill from '../hosted-media/studio.jpg';

// What the drawing is divided into, and what each of those divides into when it's opened. A project's own parts come from its
// case study: the real product, at the moments that mattered.

const SITE = 'https://itspatmorgan.com';

/** One thing in a cell. It fills the cell, or is drawn at a size of its own and scaled to fit. */
export type Part = {
  id: string;
  /** Its name over it once its cell is open. */
  name?: string;
  /** Its share of its cell, closed and open. */
  rest: number;
  open: number;
  shape: number;
  /** The size it's drawn at, and which edge it keeps to when the cell is another shape. */
  size?: [number, number];
  keep?: 'middle' | 'bottom' | 'start';
  /** Drawn at the size its cell is going to be, and only stretched on the way. */
  fluid?: boolean;
  href?: string;
  /** What it lies on, where the cell is another shape. */
  ground?: string;
  /** Put in only once its cell has opened. */
  late?: boolean;
  show: (dark: boolean) => ReactNode;
};
export type Cell = { id: string; name?: string; group: string; weight: number; shape: number; care?: number; fill: Fill; info?: Info; parts: Part[] };

const FRAME: Format = { width: 1200, height: 900, inset: 64, top: 56, ring: 12 };
/** A moment from a case study, as it plays there. */
const scene = (id: string, name: string, product: string, what: ReactNode): Part => ({
  id,
  name,
  rest: 0,
  open: 1,
  shape: 4 / 3,
  size: [640, 480],
  ground: 'texture-bg',
  late: true,
  show: () => (
    <div className={`cs-page ${product} [&_.cs-tour]:!hidden`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
      <FormatContext.Provider value={FRAME}>{what}</FormatContext.Provider>
    </div>
  ),
});

const scenes: Record<string, Part[]> = {
  'sublime-agents': [
    scene('job', 'It writes rules people can read and change', 'sb', <JobReview />),
    scene('evidence', 'Each rule shows what it would catch', 'sb', <AutoAccepted />),
    scene('limits', 'The team decides what it does alone', 'sb', <AutomationConfig />),
  ],
  'design-studio': [
    scene('growth', 'The whole product team designs in one place', 'sc', <GalleryGrowth />),
    scene('scope', 'No one can break anyone else’s work', 'sc', <ScopeCheck />),
    scene('handoff', 'Engineering builds from the prototype', 'sc', <Handoff />),
  ],
  'query-language': [
    scene('blank', 'Before: a blank box, no guidance', '', <QuerySearchBlank />),
    scene('builder', 'Every control maps to the language', '', <QueryBuilderDemo />),
    scene('today', 'Today, I’d start with natural language', '', <QueryNaturalLanguage />),
  ],
  expansion: [
    scene('rules', 'Customers were bending the firewall', 'xp', <RuleEditor />),
    scene('chain', 'Detection paired with a response', 'xp', <SignalChain />),
    scene('dashboards', 'Dashboards show the defense working', 'xp', <Dashboards />),
  ],
};

function Mark() {
  return <div className={`${styles.dots} size-full`}>{useMark('h-full').drawing}</div>;
}

const img = (src: string, alt: string, at = '') => <img src={src} alt={alt} className={`size-full object-cover ${at}`} />;

export const cells: Cell[] = [
  {
    id: 'name',
    group: 'me',
    weight: 2.2,
    shape: 2.9,
    care: 1.5,
    fill: 'across',
    parts: [
      {
        id: 'name',
        rest: 1,
        open: 1,
        shape: 2.9,
        size: [430, 148],
        keep: 'start',
        show: () => (
          <div className={`${serif} flex size-full flex-col justify-center gap-4 px-5`}>
            <h1 className="-ml-[0.03em] text-[60px] leading-[0.9] font-[380] tracking-[-0.025em] whitespace-nowrap">Patrick Morgan</h1>
            <p className="text-[21px] leading-none text-muted-foreground italic">A staff product designer {hero.headlineTail}</p>
          </div>
        ),
      },
    ],
  },
  {
    id: 'portrait',
    name: 'About',
    group: 'me',
    weight: 0.95,
    shape: 0.78,
    care: 1.4,
    fill: 'up',
    info: { title: 'I design AI agents, and I build', says: 'I design AI agents that stop email attacks, and I build my own tools and products from start to finish.', go: { label: 'About me', href: `${SITE}/about` } },
    parts: [{ id: 'portrait', rest: 1, open: 1, shape: 0.8, size: [220, 275], keep: 'bottom', show: () => <Portrait src={portrait} alt="Patrick Morgan" className="h-full" /> }],
  },
  {
    id: 'quote',
    group: 'me',
    weight: 0.85,
    shape: 1.25,
    fill: 'down',
    parts: [
      {
        id: 'quote',
        rest: 1,
        open: 1,
        shape: 1.25,
        size: [250, 168],
        keep: 'start',
        show: () => (
          <blockquote className="flex size-full flex-col justify-center px-5">
            <p className={`${serif} text-[23px] leading-[1.12] tracking-[-0.01em] italic`}>{epigraph.english}</p>
            <footer className="mt-3 text-[11px] leading-none text-muted-foreground">{epigraph.source}</footer>
          </blockquote>
        ),
      },
    ],
  },
  ...projects.map(
    (p, i): Cell => ({
      id: p.slug,
      name: p.name,
      group: 'work',
      weight: i ? 1.2 : 1.5,
      shape: 1.5,
      care: 2,
      fill: (['down', 'across', 'upright', 'up'] as const)[i],
      info: { title: p.name, says: p.says, go: { label: 'Case study', href: `${SITE}/work/${p.slug}` } },
      parts: [
        {
          id: 'card',
          rest: 1,
          open: 0.9,
          shape: 16 / 9,
          size: [464, 261],
          ground: 'texture-bg',
          show: () => (
            <div className="texture-bg relative size-full overflow-hidden">
              <ProjectVisual slug={p.slug} />
            </div>
          ),
        },
        ...scenes[p.slug],
      ],
    }),
  ),
  {
    id: 'studio',
    name: 'Design Studio',
    group: 'studio',
    weight: 2.6,
    shape: 1.28,
    care: 4,
    fill: 'across',
    info: { title: 'Design Studio', says: 'An open-source studio for prototyping, with every part of the work in one place.', go: { label: 'Explore', href: `${SITE}/design-studio` } },
    parts: [
      {
        id: 'plate',
        rest: 1,
        open: 1.5,
        shape: 1.31,
        size: [1040, 795],
        keep: 'middle',
        show: () => (
          <div className="flex size-full items-center">
            <div className="w-full">
              <Knoll />
            </div>
          </div>
        ),
      },
      { id: 'use', name: 'In use', rest: 0, open: 1, shape: 1.6, late: true, show: () => <Loop src={studioFilm} poster={studioStill} label="Design Studio, in use" className="h-full object-cover object-left-top" /> },
    ],
  },
  {
    id: 'rua',
    name: 'Rua dos Azulejos',
    group: 'own',
    weight: 2.4,
    shape: 1.45,
    care: 1.4,
    fill: 'upright',
    info: { title: 'Rua dos Azulejos', says: 'An interactive street in Lisbon. Walk it as the light and weather follow the real city, and make tiles for its walls.', go: { label: 'Visit', href: `${RUA}/k7m4p9r2v5w8x3z6` } },
    parts: [
      { id: 'film', rest: 1, open: 2, shape: 1.6, show: () => <Loop src={film} poster={filmStill} label="Rua dos Azulejos, in use" className="h-full object-cover" /> },
      {
        id: 'street',
        name: 'One street, day to night',
        rest: 0,
        open: 0.7,
        shape: 6,
        show: () => (
          <div className="flex size-full">
            {lights.map(l => (
              <img key={l.name} src={l.src} alt={l.name} className="h-full min-w-0 object-cover" style={{ flex: `${l.houses} 1 0` }} />
            ))}
          </div>
        ),
      },
      { id: 'wall', name: 'Seven traditions of tile', rest: 0, open: 0.8, shape: 1, size: [400, 400], late: true, show: () => <Wall /> },
      { id: 'house', name: 'Each house is six layers', rest: 0, open: 0.8, shape: 1, size: [360, 360], late: true, show: () => <House /> },
      { id: 'mixer', name: 'A mixer I built for its sound', rest: 0, open: 0.8, shape: 1, late: true, show: () => <Loop src={mixer} poster={mixerStill} label="The street’s sound mixer" className="h-full object-cover object-left-top" /> },
    ],
  },
  {
    id: 'patterns',
    name: 'Pattern Engine',
    group: 'own',
    weight: 1.4,
    shape: 1.3,
    fill: 'rings',
    info: { title: 'Pattern Engine', says: 'A generative art engine I designed and built. It draws an original piece for every essay on my site.', go: { label: 'Open it', href: `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx` } },
    parts: drawings.map((p, i) => ({ id: p.pattern, name: p.name, rest: i < 4 ? 1 : 0, open: 1, shape: 1, show: dark => img(stills[`../hosted-media/patterns/${p.pattern}-${dark ? 'dark' : 'light'}.webp`], `A ${p.name.toLowerCase()} drawing`) })),
  },
  {
    id: 'mark',
    name: 'Pixel Mark',
    group: 'own',
    weight: 0.75,
    shape: 1.4,
    fill: 'solid',
    info: { title: 'Pixel Mark', says: 'An identity I designed from four pixels: the letter P in braille. Personal but not literal, and made to move.', go: { label: 'See it', href: `${SITE}/lab/pixel-mark` } },
    parts: [{ id: 'mark', rest: 1, open: 1, shape: 1.6, fluid: true, show: () => <Mark /> }],
  },
  {
    id: 'writing',
    name: 'Unknown Arts',
    group: 'words',
    weight: 1.9,
    shape: 1.4,
    fill: 'down',
    info: { title: 'Unknown Arts', says: 'My newsletter on design, craft and AI, for 7,700+ readers.', go: { label: 'Subscribe', href: social.newsletter, out: true } },
    parts: featured.map((e, i) => ({ id: e.slug, name: e.title, rest: i < 4 ? 1 : 0, open: 1, shape: 1.1, fluid: true, href: `${SITE}/writing/${e.slug}`, show: () => <Art visual={{ pattern: e.pattern, seed: e.seed }} motion={false} /> })),
  },
  {
    id: 'interviews',
    name: 'Interviews',
    group: 'words',
    weight: 0.8,
    shape: 2.3,
    fill: 'across',
    info: { title: 'Interviews and features', says: 'Conversations about Design Studio and how I work.' },
    parts: [
      {
        id: 'list',
        rest: 1,
        open: 1.6,
        shape: 2.3,
        size: [330, 128],
        show: () => (
          <ul className="flex size-full flex-col justify-center px-4">
            {features.map(f => (
              <li key={f.href} className="border-t border-foreground/20 first:border-t-0">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between gap-2 py-2.5">
                  <span className={`${styles.newsreader} text-[16px] leading-5 group-hover:text-muted-foreground`}>{f.title}</span>
                  <Out size={13} className="text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        ),
      },
    ],
  },
  {
    id: 'contact',
    name: 'Contact',
    group: 'words',
    weight: 0.55,
    shape: 2.2,
    fill: 'up',
    info: { title: 'Say hello', says: 'Email is the best way to reach me.', go: { label: 'Email me', href: 'mailto:pm@itspatmorgan.com' } },
    parts: [
      {
        id: 'ways',
        rest: 1,
        open: 1.4,
        shape: 2.2,
        size: [336, 84],
        show: () => (
          <ul className={`${styles.newsreader} flex size-full flex-wrap content-center items-center justify-center gap-x-4 gap-y-0.5 text-[17px]`}>
            {([['Email', 'mailto:pm@itspatmorgan.com'], ['LinkedIn', social.linkedin], ['X', social.x], ['GitHub', social.github], ['Substack', social.newsletter]] as const).map(([name, href]) => (
              <li key={name}>
                <a href={href} className={link} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        ),
      },
    ],
  },
];

/** Cells that are only drawing, for rhythm. */
export const blanks: { id: string; group: string; fill: Fill; pitch: number }[] = [
  { id: 'b1', group: 'me', fill: 'rings', pitch: 6.5 },
  { id: 'b2', group: 'me', fill: 'down', pitch: 4 },
  { id: 'b3', group: 'own', fill: 'across', pitch: 4 },
  { id: 'b4', group: 'own', fill: 'solid', pitch: 4 },
  { id: 'b5', group: 'words', fill: 'upright', pitch: 6.5 },
  { id: 'b6', group: 'words', fill: 'rings', pitch: 4 },
];

export const groups = [
  { id: 'work', name: 'Work' },
  { id: 'studio', name: 'Studio' },
  { id: 'own', name: 'Projects' },
  { id: 'words', name: 'Writing' },
];
