import type { ReactNode } from 'react';
import { social } from '@/systems/website/components/site-shell';
import { clock, skyAt } from '../living/figures';
import { Press, Scrub } from '../living/words';
import { useMark } from '../mark';
import { RUA } from '../rua';
import wow from '../wow.module.css';
import mixer from '../../hosted-media/mixer.mp4';
import mixerStill from '../../hosted-media/mixer.jpg';
import rua from '../../hosted-media/rua.mp4';
import ruaStill from '../../hosted-media/rua.jpg';
import { STUDIO } from '../book';
import { link } from '../grid';
import { everyEssay } from './essays';
import { ramp, type Ctl, type Film } from './knobs';
import { Cell, dotsOf, Engine, letterOf, Reel, Walk, WritingPage } from './scenes';
import { AboutPage } from './about';
import { GuidePage } from './guide';
import { BotCase, EmailCase, QueryCase, StudioCase, TeamCase } from './work';

// What each thing on the table opens into: a page with something to do at the top of it, or the thing itself, played a step at a
// time. Words that are lit up in a sentence work what's on stage.

/** A way through to another film. Things he's made lead to each other. */
function Door({ to, children }: { to: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={to} className={`${link} cursor-pointer whitespace-nowrap`}>
      {children} <span aria-hidden="true">→</span>
    </button>
  );
}

const SITE = 'https://itspatmorgan.com';
const ENGINE = `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`;

function Mark({ c, at }: { c: Ctl; at: number }) {
  return <div className={`${wow.dots} absolute inset-0 p-[4%]`}>{useMark('h-full', { at, playing: c.playing }).drawing}</div>;
}

const patternsIn = ['ridgelines', 'harmonograph', 'contours', 'ripples', 'streamlines', 'planet', 'cells', 'field'];
const name = (id: string) => id.replace('-', ' ');
const nextIn = (id: string) => patternsIn[(patternsIn.indexOf(id) + 1) % patternsIn.length];
/** The essays the engine drew for that make the strongest pictures. */
const drawn = ['build-a-design-os', 'ai-needs-a-plan', 'how-i-rebuilt-my-portfolio-with-claude-code', 'prototype-code-is-not-production-code-and-thats-okay', 'the-rhythm-of-creative-progress'].map(s => everyEssay.findIndex(e => e.slug === s)).filter(i => i >= 0);
/** The stage set to draw an essay's own art. */
export const drawing = (i: number) => ({ essay: i, pattern: everyEssay[i].pattern ?? 'contours', seed: everyEssay[i].seed ?? 1, scale: 1, weight: 1 });
export const films: Film[] = [
  {
    id: 'sublime-agents',
    name: 'AI agent for email security',
    ask: 'Would you let this email in?',
    begin: { qr: false, payroll: false, days: 180 },
    says: 'Missed attacks now get a fix in under 2 hours, not days.',
    facts: 'Sublime Security',
    page: c => <EmailCase c={c} />,
  },
  {
    id: 'design-studio',
    name: 'Prototyping at Sublime',
    ask: 'How does a whole team design in one place?',
    says: 'About 12 people have made hundreds of prototypes in the tool I built.',
    facts: 'Sublime Security',
    page: c => <TeamCase c={c} />,
  },
  {
    id: 'query-language',
    name: 'Visual query builder',
    ask: 'Which of your databases are live?',
    begin: { production: false, reach: false },
    says: 'New customers ran their first query in 1 day, not 21.',
    facts: 'JupiterOne',
    page: c => <QueryCase c={c} />,
  },
  {
    id: 'expansion',
    name: 'Bot defense product',
    ask: 'Can you find the bots?',
    begin: { limit: 150 },
    says: 'I found a new product in the pieces we already had.',
    facts: 'Signal Sciences',
    page: c => <BotCase c={c} />,
  },
  {
    id: 'studio',
    name: 'Design Studio',
    ask: 'What if you could change this page?',
    begin: { corner: 8 },
    says: 'The studio I built for my team, rebuilt as open source for anyone.',
    facts: 'Open source',
    page: c => <StudioCase c={c} />,
  },
  {
    id: 'rua',
    name: 'Rua dos Azulejos',
    ask: 'What time is it in Lisbon?',
    says: 'A street in Lisbon that keeps the real city’s hours.',
    facts: 'Designed and built by me',
    link: { label: 'Walk it yourself', href: `${RUA}/k7m4p9r2v5w8x3z6` },
    chapters: [
      { scene: 'film', name: 'Arrive', ms: 8000, say: () => 'You arrive, and the street paints its own name.', show: c => <Reel src={rua} poster={ruaStill} from={0} to={8} playing={c.playing} label="Arriving at the street" phone="45%" /> },
      { scene: 'film', name: 'Tile a house', ms: 12000, say: () => 'Tile a house of your own, in one of seven real traditions.', show: c => <Reel src={rua} poster={ruaStill} from={8} to={20} playing={c.playing} label="Tiling a house" phone="100%" /> },
      { scene: 'film', name: 'Lift a tile', ms: 5800, say: () => 'Lift a tile off the wall, and turn it over.', show: c => <Reel src={rua} poster={ruaStill} from={20} to={26} playing={c.playing} label="Reading a tile’s history" phone="60%" /> },
      {
        name: 'A day on the street',
        ms: 22000,
        live: true,
        auto: t => ({ hour: Math.round((5.5 + t * 17.5) * 12) / 12, walk: ramp(t, 0, 1, 0, 1) }),
        say: c => (
          <>
            It keeps Lisbon’s real light. At <Scrub value={c.now.hour} min={0} max={24} step={1 / 12} travel={3} round label="The hour" say={clock} room={5} onChange={hour => c.set({ hour })} /> there, {skyAt(c.now.hour)}.
          </>
        ),
        show: c => <Walk c={c} />,
      },
      { name: 'Its sound', ms: 8000, say: () => 'I mixed its sound too, on a mixer I built for it.', show: c => <Reel src={mixer} poster={mixerStill} from={0} to={26} playing={c.playing} label="The street’s sound mixer" phone="0%" /> },
    ],
  },
  {
    id: 'patterns',
    name: 'Pattern Engine',
    ask: 'Can you play a drawing?',
    says: 'A generative art engine that draws for everything I publish.',
    facts: 'Designed and built by me',
    link: { label: 'Open the engine', href: ENGINE },
    chapters: [
      ...([
        ['Ridgelines', 'ridgelines', 801, 'This is being drawn right now, by an engine I built. Move across it.'],
        ['Harmonograph', 'harmonograph', 164, 'It knows sixteen ways to draw.'],
      ] as const).map(([title, pattern, seed, says]) => ({ scene: 'engine', name: title, ms: 6500, live: true, auto: () => ({ pattern, seed, scale: 1, weight: 1 }), say: () => says, show: (c: Ctl) => <Engine c={c} /> })),
      {
        scene: 'engine',
        name: 'Play it',
        ms: 14000,
        live: true,
        auto: t => ({ pattern: t < 0.5 ? 'contours' : 'ripples', seed: t < 0.5 ? 310 : 21, scale: Math.round((t < 0.5 ? ramp(t, 0.06, 0.4, 0.7, 1.6) : 1) * 20) / 20, weight: Math.round((t < 0.5 ? 1 : ramp(t, 0.56, 0.9, 0.6, 2.2)) * 20) / 20 }),
        say: c => (
          <>
            Play it: <Press onClick={() => c.set({ pattern: nextIn(c.now.pattern) })}>{name(c.now.pattern)}</Press> at <Scrub value={c.now.scale} min={0.5} max={2} step={0.05} travel={6} label="Scale" say={v => `${v.toFixed(2)}×`} room={5} onChange={scale => c.set({ scale })} />, lines at{' '}
            <Scrub value={c.now.weight} min={0.5} max={2.5} step={0.05} travel={6} label="Line weight" say={v => `${v.toFixed(2)}×`} room={5} onChange={weight => c.set({ weight })} />, and <Press onClick={() => c.set({ seed: 1 + Math.floor(Math.random() * 998) })}>deal another</Press>.
          </>
        ),
        show: c => <Engine c={c} />,
      },
      {
        scene: 'engine',
        name: 'Art for every essay',
        ms: 15000,
        live: true,
        auto: t => drawing(drawn[Math.min(drawn.length - 1, Math.floor(t * drawn.length))]),
        say: c => (
          <>
            Every essay gets its own. This is <Press onClick={() => c.set(drawing(drawn[(drawn.indexOf(c.now.essay) + 1) % drawn.length]))}>{everyEssay[c.now.essay].title}</Press>. <Door to={() => c.visit('writing', 0, { essay: c.now.essay })}>See the essay</Door>
          </>
        ),
        show: c => <Engine c={c} />,
      },
    ],
  },
  {
    id: 'writing',
    name: 'Unknown Arts',
    ask: 'What’s worth writing 193 essays about?',
    says: 'Essays on design, craft and AI, for 7,700+ readers.',
    facts: 'Writing since 2022',
    link: { label: 'Subscribe', href: social.newsletter, out: true },
    page: c => <WritingPage c={c} art={() => c.visit('patterns', 3, drawing(c.now.essay))} />,
  },
  {
    id: 'principles',
    name: '50 principles',
    ask: 'What have I learned from making things?',
    says: 'Everything I’ve learned about making things, with a drawing for each.',
    facts: 'From Unknown Arts',
    page: c => <GuidePage still={c.still} phone={c.phone} />,
  },
  {
    id: 'mark',
    name: 'Pixel Mark',
    ask: 'Can you write your name in pixels?',
    says: 'Four pixels that spell my initial.',
    facts: 'Identity, designed and animated by me',
    link: { label: 'Its story', href: `${SITE}/lab/pixel-mark` },
    chapters: [
      { scene: 'mark', name: 'Four dots', ms: 4200, say: () => 'Four pixels, and the letter P in braille.', show: c => <Mark c={c} at={0} /> },
      { scene: 'mark', name: 'A name', ms: 4600, say: () => 'Seven letters spell my first name.', show: c => <Mark c={c} at={1} /> },
      { scene: 'mark', name: 'A pattern', ms: 5600, say: () => 'Repeated, it makes a pattern that moves.', show: c => <Mark c={c} at={2} /> },
      { name: 'Write with it', ms: 9000, live: true, auto: t => ({ dots: dotsOf('designp'[Math.min(6, Math.floor(t * 7))]) }), say: c => <>Press the pixels to write your own letter. {letterOf(c.now.dots) ? <>This one is {letterOf(c.now.dots)?.toUpperCase()}.</> : 'This one isn’t a letter yet.'}</>, show: c => <Cell c={c} /> },
    ],
  },
  {
    id: 'portrait',
    name: 'Patrick Morgan',
    ask: 'Who makes all this?',
    says: 'Where I’m from, and every room I’ve worked in since.',
    facts: 'Los Angeles',
    page: c => <AboutPage c={c} />,
  },
];
