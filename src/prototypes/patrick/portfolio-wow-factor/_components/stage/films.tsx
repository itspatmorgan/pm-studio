import { useDark } from '@/systems/website/components/theme-hooks';
import { Dashboards, RuleEditor, SignalChain } from '@/systems/website/components/expansion';
import { FigmaFlow, QueryNaturalLanguage, QuerySearchBlank } from '@/systems/website/components/query-builder';
import { social } from '@/systems/website/components/site-shell';
import { GalleryGrowth, Handoff, OpenStudio, Workspace } from '@/systems/website/components/studio-case';
import { JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { Fragment, useRef, type ReactNode } from 'react';
import { features } from '../content';
import { clock, skyAt } from '../living/figures';
import { makes, Parts } from '../living/parts';
import { Press, Scrub, Toggle } from '../living/words';
import { useMark } from '../mark';
import { RUA } from '../rua';
import wow from '../wow.module.css';
import dinner from '../../assets/about/personal-dinner.jpg';
import airport from '../../assets/about/personal-airport.jpg';
import hollywood from '../../assets/about/personal-hollywood.jpg';
import living from '../../assets/about/living-room.jpg';
import backyard from '../../assets/community/backyard-host.jpg';
import evening from '../../assets/community/night-gathering.jpg';
import park from '../../assets/community/park-group-selfie.jpg';
import patio from '../../assets/community/patio-selfie.jpg';
import mixer from '../../hosted-media/mixer.mp4';
import mixerStill from '../../hosted-media/mixer.jpg';
import rua from '../../hosted-media/rua.mp4';
import ruaStill from '../../hosted-media/rua.jpg';
import studio from '../../hosted-media/studio-tour.mp4';
import studioDark from '../../hosted-media/studio-tour-dark.mp4';
import studioDarkStill from '../../hosted-media/studio-tour-dark.jpg';
import studioStill from '../../hosted-media/studio-tour.jpg';
import { STUDIO } from '../book';
import { link } from '../grid';
import { everyEssay } from './essays';
import { ramp, type Ctl, type Film } from './knobs';
import { Ask, Cell, Demo, dotsOf, Engine, Fit, Hello, letterOf, Prints, Race, ReadingRoom, ReadOne, Reel, Rooms, RuleBench, Talk, Threshold, Walk } from './scenes';
import { Wind } from './wind';

// What each thing on the table has to show, in order. A film plays the real thing, says one sentence at a time, and is whole: nobody
// has to go anywhere else to get it. Words that are lit up in a sentence work what's on stage.

/** A way through to another film. Things he's made lead to each other. */
function Door({ to, children }: { to: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={to} className={`${link} cursor-pointer whitespace-nowrap`}>
      {children} <span aria-hidden="true">→</span>
    </button>
  );
}

const SITE = 'https://itspatmorgan.com';
const study = (slug: string) => ({ label: 'Written up', href: `${SITE}/work/${slug}` });
const ENGINE = `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`;

function StudioReel({ c }: { c: Ctl }) {
  const ref = useRef<HTMLDivElement>(null);
  const dark = useDark(ref);
  return (
    <div ref={ref} className="absolute inset-0">
      <Reel key={String(dark)} src={dark ? studioDark : studio} poster={dark ? studioDarkStill : studioStill} from={0} to={21} playing={c.playing} label="Design Studio, in use" phone="27%" />
    </div>
  );
}
function Mark({ c, at }: { c: Ctl; at: number }) {
  return <div className={`${wow.dots} absolute inset-0 p-[4%]`}>{useMark('h-full', { at, playing: c.playing }).drawing}</div>;
}

const patternsIn = ['ridgelines', 'harmonograph', 'contours', 'ripples', 'streamlines', 'planet', 'cells', 'field'];
const name = (id: string) => id.replace('-', ' ');
const nextIn = (id: string) => patternsIn[(patternsIn.indexOf(id) + 1) % patternsIn.length];
/** The essays the engine drew for that make the strongest pictures. */
const drawn = ['build-a-design-os', 'ai-needs-a-plan', 'how-i-rebuilt-my-portfolio-with-claude-code', 'prototype-code-is-not-production-code-and-thats-okay', 'the-rhythm-of-creative-progress'].map(s => everyEssay.findIndex(e => e.slug === s)).filter(i => i >= 0);
const drawing = (i: number) => ({ essay: i, pattern: everyEssay[i].pattern ?? 'contours', seed: everyEssay[i].seed ?? 1, scale: 1, weight: 1 });
/** A walk back through the archive, from the newest. */
const shelf = ['build-a-design-os', 'designers-are-a-rare-breed', 'the-rhythm-of-creative-progress', 'power-law-careers', 'picassos-bull-the-art-of-earning-simplicity', 'mac-miller-the-hollow-promise-of-success', 'be-a-skill-surfer', 'ai-is-a-prism-not-a-source', 'voice-in-interface-out'].map(s => everyEssay.findIndex(e => e.slug === s)).filter(i => i >= 0);

export const films: Film[] = [
  {
    id: 'sublime-agents',
    name: 'AI agent for email security',
    says: 'Missed attacks now get a fix in under 2 hours, not days.',
    facts: 'Staff Product Designer at Sublime Security, 2025 to now',
    link: study('sublime-agents'),
    chapters: [
      {
        name: 'The problem',
        ms: 8600,
        say: () => 'This attack got through. No rule had caught it.',
        beats: [
          { at: 0, cam: [0.37, 0.56, 0.7, 0.31] },
          { at: 2100, say: 'So an engineer had to write one, by hand.', cam: [0.7, 0.4, 0.72, 0.66] },
          { at: 4300, say: 'That took days or weeks, for every attack.', cam: [0.31, 0.3, 0.6, 0.31] },
        ],
        show: c => <Demo c={c} wide product="sb"><MessageDetail variant="gap" /></Demo>,
      },
      {
        name: 'One click',
        ms: 13800,
        say: () => 'I designed an AI agent to do it instead.',
        beats: [
          { at: 0, cam: [0.72, 0.62, 0.62, 0.69] },
          { at: 4700, say: 'It reads the attack, drafts a rule, and tests it on past email.', cam: [0.52, 0.5, 0.82, 0.5] },
        ],
        show: c => <Demo c={c} wide product="sb"><MessageDetail variant="handoff" /></Demo>,
      },
      {
        name: 'You decide',
        ms: 8000,
        say: () => 'You get a rule you can read, with its score.',
        beats: [
          { at: 0, cam: [0.52, 0.5, 0.86, 0.36] },
          { at: 2300, say: 'You decide.', cam: [0.5, 0.5, 0.62, 0.47] },
          { at: 4600, say: 'Say yes, and it’s live.', cam: [0.52, 0.42, 0.86, 0.29] },
        ],
        show: c => <Demo c={c} wide product="sb"><JobReview /></Demo>,
      },
      {
        name: 'Test the rule',
        ms: 15000,
        live: true,
        auto: t => ({ qr: true, payroll: t < 0.56 || t > 0.74, days: Math.round(t < 0.5 ? ramp(t, 0.06, 0.42, 5, 45) : 45) }),
        say: c => (
          <>
            Try it on sample email. Stop <Toggle on={c.now.qr} onChange={qr => c.set({ qr })}>QR codes</Toggle> about <Toggle on={c.now.payroll} onChange={payroll => c.set({ payroll })}>payroll</Toggle> from domains under{' '}
            <Scrub value={c.now.days} min={1} max={180} label="Age of the sender’s domain, in days" room={3} onChange={days => c.set({ days })} /> days old.
          </>
        ),
        show: c => <RuleBench c={c} />,
      },
      { name: 'Days to hours', ms: 8600, auto: t => ({ race: ramp(t, 0.02, 0.94, 0, 1) }), say: () => 'Days or weeks of work, done in under 2 hours.', show: c => <Race t={c.now.race} days={14} every={1} part={2 / 24} short="Under 2 hours, with the agent" long="Two weeks, by hand" /> },
    ],
  },
  {
    id: 'design-studio',
    name: 'Prototyping at Sublime',
    says: 'About 12 people have made hundreds of prototypes in the tool I built.',
    facts: 'Sole designer and builder, 2026 to now',
    link: study('design-studio'),
    chapters: [
      {
        name: 'One place',
        ms: 7200,
        say: () => 'Our AI prototypes were scattered all over.',
        beats: [
          { at: 0, cam: [0.5, 0.5, 0.94, 0.36] },
          { at: 2300, say: 'I built a studio for them. About 12 people have made hundreds.', cam: [0.52, 0.5, 0.86, 0.34] },
        ],
        show: c => <Demo c={c} wide product="sc"><GalleryGrowth /></Demo>,
      },
      {
        name: 'An idea, start to finish',
        ms: 15800,
        say: () => 'Every idea keeps its whole story: the flow,',
        beats: [
          { at: 0, cam: [0.62, 0.42, 0.72, 0.57] },
          { at: 4200, say: 'the thinking behind it,', cam: [0.63, 0.42, 0.62, 0.33] },
          { at: 7900, say: 'a rough version to argue over,', cam: [0.625, 0.46, 0.6, 0.38] },
          { at: 11400, say: 'and one made with the product’s real parts.', cam: [0.625, 0.46, 0.6, 0.38] },
        ],
        show: c => <Demo c={c} wide product="sc"><Workspace /></Demo>,
      },
      { name: 'The handoff', ms: 9800, say: c => <>Then engineering builds from those same files. I’ve since made it <Door to={() => c.visit('studio')}>open source</Door></>, show: c => <Demo c={{ ...c, cam: [0.54, 0.55, 0.9, 0.31] }} wide product="sc"><Handoff /></Demo> },
    ],
  },
  {
    id: 'query-language',
    name: 'Visual query builder',
    says: 'New customers ran their first query in 1 day, not 21.',
    facts: 'Lead Product Designer at JupiterOne, 2022',
    link: study('query-language'),
    chapters: [
      { name: 'A blank box', ms: 7600, say: () => 'New customers got a blank box, and a language they’d never seen.', show: c => <Demo c={c}><QuerySearchBlank /></Demo> },
      { name: 'Browse it', ms: 7800, say: () => 'I turned what they could ask for into something to browse.', show: c => <Demo c={c}><FigmaFlow sequence="select" /></Demo> },
      {
        name: 'Ask it yourself',
        ms: 11000,
        live: true,
        auto: t => ({ production: t > 0.22, reach: t > 0.5 }),
        say: c => (
          <>
            And how to ask, into controls. Find data stores <span className="whitespace-nowrap"><Toggle on={c.now.production} onChange={production => c.set({ production })}>in production</Toggle>,</span> and <span className="whitespace-nowrap"><Toggle on={c.now.reach} onChange={reach => c.set({ reach })}>who can reach them</Toggle>.</span>
          </>
        ),
        show: c => <Ask c={c} />,
      },
      { name: '21 days to 1', ms: 8200, auto: t => ({ race: ramp(t, 0.02, 0.94, 0, 1) }), say: () => 'Their first query used to take 21 days. Now it took 1.', show: c => <Race t={c.now.race} days={21} every={7} part={1} short="1 day, with the builder" long="21 days, before it" /> },
      { name: 'Today', ms: 12800, say: () => 'That was before ChatGPT. Today I’d start with plain words.', beats: [{ at: 0 }, { at: 4700, say: 'And let the answer teach the language.' }], show: c => <Demo c={c}><QueryNaturalLanguage /></Demo> },
    ],
  },
  {
    id: 'expansion',
    name: 'Bot defense product',
    says: 'I found a new product in the pieces we already had.',
    facts: 'Senior Product Designer at Signal Sciences, 2019',
    link: study('expansion'),
    chapters: [
      { name: 'The clue', ms: 8200, say: () => 'Customers were fighting bots with our firewall, one handmade rule at a time.', show: c => <Demo c={{ ...c, cam: [0.5, 0.4, 0.84, 0.35] }} product="xp"><RuleEditor /></Demo> },
      {
        name: 'Ready-made',
        ms: 13200,
        say: () => 'So I made what they were building ready to switch on.',
        beats: [
          { at: 0, cam: [0.5, 0.46, 0.84, 0.33] },
          { at: 3000, say: 'Each kind of bot comes with a response.', cam: [0.5, 0.42, 0.84, 0.35] },
          { at: 6900, say: 'It gets flagged, then blocked, by itself.', cam: [0.5, 0.46, 0.84, 0.33] },
          { at: 9400, say: 'It gets flagged, then blocked, by itself.', cam: [0.5, 0.7, 0.84, 0.33] },
        ],
        show: c => <Demo c={c} product="xp"><SignalChain /></Demo>,
      },
      {
        name: 'Set the limit',
        ms: 10500,
        live: true,
        auto: t => ({ block: t > 0.62, limit: Math.round(t < 0.6 ? ramp(t, 0.08, 0.5, 170, 60) : 60) }),
        say: c => (
          <>
            People browse slowly and bots don’t. Past <Scrub value={c.now.limit} min={20} max={170} step={5} label="Requests a minute" room={3} onChange={limit => c.set({ limit })} /> requests a minute,{' '}
            <Press onClick={() => c.set({ block: !c.now.block })}>{c.now.block ? 'block them' : 'flag them'}</Press>.
          </>
        ),
        show: c => <Threshold c={c} />,
      },
      { name: 'See it work', ms: 8000, say: () => 'And teams could finally see what was getting through.', beats: [{ at: 0, cam: [0.5, 0.28, 0.56, 0.5] }, { at: 4000, say: 'A new product, made from parts we already had.', cam: [0.5, 0.48, 0.92, 0.64] }], show: c => <Demo c={c} product="xp"><Dashboards /></Demo> },
    ],
  },
  {
    id: 'studio',
    name: 'Design Studio',
    says: 'The studio I built for my team, rebuilt as open source for anyone.',
    facts: 'Open source, designed and built by me',
    link: { label: 'GitHub', href: 'https://github.com/itspatmorgan/design-studio', out: true },
    chapters: [
      {
        name: 'One place',
        ms: 20600,
        say: () => 'I designed this site in a studio I built.',
        beats: [
          { at: 0 },
          { at: 3000, say: 'Every version sits side by side, and they all run.' },
          { at: 13600, say: 'And they’re all made from the same set of real parts.' },
        ],
        show: c => <StudioReel c={c} />,
      },
      {
        name: 'One set of parts',
        ms: 14000,
        live: true,
        auto: t => ({ make: Math.min(3, Math.floor(t * 4.6)), corner: Math.round(ramp(t, 0.82, 0.97, 4, 20)) }),
        say: c => (
          <>
            Try it. Make a{' '}
            {makes.map((m, i) => (
              <Fragment key={m}>
                <span className="whitespace-nowrap">
                  <Press current={c.now.make === i} onClick={() => c.set({ make: i })}>
                    {m}
                  </Press>
                  {i !== 2 && ','}
                </span>{' '}
                {i === 2 && 'or '}
              </Fragment>
            ))}
            and round every corner to <Scrub value={c.now.corner} min={0} max={28} label="Corner radius" room={2} onChange={corner => c.set({ corner })} />.
          </>
        ),
        show: c => (
          <div className="absolute inset-0 p-6 lg:p-12">
            <Fit w={1000} h={634} most={2}>
              <Parts make={c.now.make} corner={c.now.corner} />
            </Fit>
          </div>
        ),
      },
      {
        name: 'Finished, or rough',
        ms: 9800,
        say: c => <>It began as <span className="whitespace-nowrap"><Door to={() => c.visit('design-studio')}>a tool for my own team</Door>.</span> Now it’s open source.</>,
        beats: [
          { at: 0, cam: [0.5, 0.42, 0.8, 0.52] },
          { at: 4200, say: 'Too polished to question? Make it rough in one click.', cam: [0.53, 0.42, 0.8, 0.37] },
        ],
        show: c => <Demo c={c} wide product="sc"><OpenStudio /></Demo>,
      },
    ],
  },
  {
    id: 'rua',
    name: 'Rua dos Azulejos',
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
    says: 'Essays on design, craft and AI, for 7,700+ readers.',
    facts: 'Writing since 2022',
    link: { label: 'Subscribe', href: social.newsletter, out: true },
    chapters: [
      { name: 'The shelf', ms: 20000, live: true, auto: t => ({ essay: shelf[Math.min(shelf.length - 1, Math.floor(t * shelf.length))] }), say: c => (
          <>
            193 essays since 2022, each on the day it came out. Run along them
            {everyEssay[c.now.essay].pattern ? <>, or <Door to={() => c.visit('patterns', 3, drawing(c.now.essay))}>play with its art</Door></> : '.'}
          </>
        ), show: c => <ReadingRoom c={c} /> },
      { name: 'Read one', ms: 20000, live: true, auto: t => ({ read: ramp(t, 0.14, 1, 0, 1) }), say: () => 'Start here: fifty principles I keep coming back to.', show: c => <ReadOne c={c} /> },
    ],
  },
  {
    id: 'mark',
    name: 'Pixel Mark',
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
    says: 'I’ve never been easy to put in a box.',
    facts: 'Los Angeles',
    link: { label: 'More about me', href: `${SITE}/about` },
    chapters: [
      { scene: 'room', name: 'Hello', ms: 6500, live: true, say: () => 'I design software, I build it, and I write about it.', show: c => <Room c={c} /> },
      {
        name: 'Where I’m from',
        ms: 8500,
        live: true,
        say: () => 'I grew up singing in musicals in Hollidaysburg, Pennsylvania. Yes, it’s real.',
        show: c => (
          <div className="absolute inset-0 grid gap-2 bg-background max-lg:grid-rows-3 lg:grid-cols-3">
            {([[hollywood, 'Patrick below the Hollywood sign', [0.25, 0.4]], [dinner, 'Patrick at dinner with chopsticks', [0.55, 0.4]], [airport, 'Patrick at an airport', [0.5, 0.6]]] as const).map(([src, alt, keep]) => (
              <Wind key={src} src={src} alt={alt} keep={[...keep]} onHold={c.hold} className="min-h-0" />
            ))}
          </div>
        ),
      },
      { name: 'One room to the next', ms: 12000, live: true, say: () => 'It looks like pivots. It felt like following the energy from one room to the next.', show: () => <Rooms /> },
      { scene: 'room', name: 'The labyrinth', ms: 12000, live: true, auto: t => ({ wound: t > 0.06 && t < 0.9 }), say: c => <>Daedalus invented his way out of a labyrinth, by <Door to={() => c.visit('writing')}>unknown arts</Door>. Press and hold to wind your own.</>, show: c => <Room c={c} /> },
      { name: 'Say hello', ms: 5000, live: true, say: () => 'I live in Los Angeles. Come say hello.', show: () => <Hello /> },
    ],
  },
  {
    id: 'community',
    name: 'Showing up',
    says: 'Gatherings, talks and interviews with people who make things.',
    facts: 'Los Angeles, and online',
    chapters: [
      {
        name: 'In the room',
        ms: 10000,
        live: true,
        auto: t => ({ seen: Math.min(4, Math.floor(t * 5.4)) }),
        say: () => 'I host small gatherings for people who make things.',
        show: c => (
          <Prints
            c={c}
            shots={[
              { src: backyard, alt: 'A backyard conversation circle at a gathering' },
              { src: evening, alt: 'An evening gathering of creative people in Los Angeles' },
              { src: patio, alt: 'A small gathering around a patio table' },
              { src: park, alt: 'A group selfie from a creative picnic in Los Angeles' },
            ]}
          />
        ),
      },
      { name: 'Dive Club', ms: 9000, live: true, say: c => <>On Dive Club, I talked about <Door to={() => c.visit('design-studio')}>the prototyping tool I built</Door>.</>, show: c => <Talk c={c} image={features[0].image} alt={features[0].alt} video="628c4YuxAEM" href={features[0].href} /> },
      { name: 'Maven', ms: 8000, live: true, say: () => 'Xinran Ma and I taught others to build their own. 600+ signed up.', show: c => <Talk c={c} image={features[1].image} alt={features[1].alt} href={features[1].href} /> },
    ],
  },
];

/** His living room. It's the same photo at the start of his story and at the end. */
function Room({ c }: { c: Ctl }) {
  return <Wind src={living} alt="Patrick at home on his sofa, with a guitar on the wall" keep={[0.5, c.phone ? 0.5 : 0.52]} self={c.now.wound} from={c.phone ? [0.43, 0.42] : [0.418, 0.32]} hint onHold={c.hold} className="!absolute inset-0" />;
}
