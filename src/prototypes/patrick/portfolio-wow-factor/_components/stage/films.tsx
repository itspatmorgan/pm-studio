import { useDark } from '@/systems/website/components/theme-hooks';
import { Dashboards, Kits, RuleEditor, SignalChain } from '@/systems/website/components/expansion';
import { FigmaFlow, QueryNaturalLanguage, QuerySearchBlank } from '@/systems/website/components/query-builder';
import { social } from '@/systems/website/components/site-shell';
import { GalleryGrowth, Handoff, OpenStudio, ScopeCheck, Workspace } from '@/systems/website/components/studio-case';
import { AdeJobs, AutomationConfig, JobReview, MessageDetail } from '@/systems/website/components/sublime';
import { Fragment, useRef, type ReactNode } from 'react';
import { features } from '../content';
import { clock, skyAt } from '../living/figures';
import { makes, Parts } from '../living/parts';
import { Press, Scrub, Toggle } from '../living/words';
import { useMark } from '../mark';
import { House, RUA, Wall } from '../rua';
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
import studio from '../../hosted-media/studio.mp4';
import studioDark from '../../hosted-media/studio-dark.mp4';
import studioDarkStill from '../../hosted-media/studio-dark.jpg';
import studioStill from '../../hosted-media/studio.jpg';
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
      <Reel key={String(dark)} src={dark ? studioDark : studio} poster={dark ? studioDarkStill : studioStill} from={0} to={28.9} playing={c.playing} label="Design Studio, in use" />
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
      { name: 'The problem', ms: 8600, say: () => 'Every attack that got through needed a new rule, and an engineer wrote and tested each one by hand.', show: c => <Demo wide product="sb" playing={c.playing}><MessageDetail variant="gap" /></Demo> },
      { name: 'One click', ms: 13800, say: () => 'I designed an AI agent that takes it from there. One click beside the attack starts the job.', show: c => <Demo wide product="sb" playing={c.playing}><MessageDetail variant="handoff" /></Demo> },
      { name: 'A rule people can read', ms: 8000, say: () => 'It writes a rule, not a black box. People can read it, change it, accept it or turn it off.', show: c => <Demo wide product="sb" playing={c.playing}><JobReview /></Demo> },
      {
        name: 'Test the rule',
        ms: 15000,
        live: true,
        auto: t => ({ qr: true, payroll: t < 0.56 || t > 0.74, days: Math.round(t < 0.5 ? ramp(t, 0.06, 0.42, 5, 45) : 45) }),
        say: c => (
          <>
            It tries each rule on real email first. Stop <Toggle on={c.now.qr} onChange={qr => c.set({ qr })}>QR codes</Toggle> about <Toggle on={c.now.payroll} onChange={payroll => c.set({ payroll })}>payroll</Toggle> from domains under{' '}
            <Scrub value={c.now.days} min={1} max={180} label="Age of the sender’s domain, in days" room={3} onChange={days => c.set({ days })} /> days old.
          </>
        ),
        show: c => <RuleBench c={c} />,
      },
      { name: 'The team sets the limit', ms: 12200, say: () => 'Each team decides how much the agent does alone, and how well a rule has to score to go live by itself.', show: c => <Demo wide product="sb" playing={c.playing}><AutomationConfig /></Demo> },
      { name: 'Days to hours', ms: 8600, auto: t => ({ race: ramp(t, 0.08, 0.96, 0, 1) }), say: () => 'A fix that took days or weeks now takes under 2 hours. This is that difference, to scale.', show: c => <Race t={c.now.race} days={14} every={1} part={2 / 24} short="Under 2 hours, with the agent" long="Two weeks, by hand" /> },
      { name: 'Keeping score', ms: 7000, say: () => 'The agent’s own page keeps score: how fast it covers a threat, the hours it saves, the attacks it blocks.', show: c => <Demo wide product="sb" playing={c.playing}><AdeJobs /></Demo> },
    ],
  },
  {
    id: 'design-studio',
    name: 'Prototyping at Sublime',
    says: 'About 12 people have made hundreds of prototypes in the tool I built.',
    facts: 'Sole designer and builder, 2026 to now',
    link: study('design-studio'),
    chapters: [
      { name: 'One place', ms: 7400, say: () => 'AI prototypes were scattered, and product code was too heavy to try ideas in. So I built a place in between.', show: c => <Demo wide product="sc" playing={c.playing}><GalleryGrowth /></Demo> },
      { name: 'Real components', ms: 16000, say: () => 'It runs on the product’s real components and rules, so what people make there looks and works like the real thing.', show: c => <Demo wide product="sc" playing={c.playing}><Workspace /></Demo> },
      { name: 'Room to try things', ms: 8600, say: () => 'Everyone has their own space, so nobody can break anyone else’s work. Shared changes get a review.', show: c => <Demo product="sc" playing={c.playing}><ScopeCheck /></Demo> },
      { name: 'The handoff', ms: 12200, say: c => <>And engineering builds from the prototype itself. Then I rebuilt it as <Door to={() => c.visit('studio')}>open source</Door>, for anyone.</>, show: c => <Demo wide product="sc" playing={c.playing}><Handoff /></Demo> },
    ],
  },
  {
    id: 'query-language',
    name: 'Visual query builder',
    says: 'New customers ran their first query in 1 day, not 21.',
    facts: 'Lead Product Designer at JupiterOne, 2022',
    link: study('query-language'),
    chapters: [
      { name: 'A blank box', ms: 8200, say: () => 'Every question had to be written in a query language only this product used. New customers got a blank box.', show: c => <Demo playing={c.playing}><QuerySearchBlank /></Demo> },
      { name: 'What you can ask', ms: 8200, say: () => 'First, I showed people what they could ask, with hundreds of asset types sorted so anyone could browse them.', show: c => <Demo playing={c.playing}><FigmaFlow sequence="select" /></Demo> },
      {
        name: 'Ask it yourself',
        ms: 11000,
        live: true,
        auto: t => ({ production: t > 0.22, reach: t > 0.5 }),
        say: c => (
          <>
            Then, how to ask. Find data stores <Toggle on={c.now.production} onChange={production => c.set({ production })}>in production</Toggle>, and <span className="whitespace-nowrap"><Toggle on={c.now.reach} onChange={reach => c.set({ reach })}>who can reach them</Toggle>.</span> Each control is a piece of the language.
          </>
        ),
        show: c => <Ask c={c} />,
      },
      { name: 'Which way it points', ms: 10000, say: () => 'Even the hardest part, which way two things connect, became something to see and switch.', show: c => <Demo playing={c.playing}><FigmaFlow sequence="direction" /></Demo> },
      { name: '21 days to 1', ms: 8600, auto: t => ({ race: ramp(t, 0.08, 0.96, 0, 1) }), say: () => 'New customers used to take three weeks to run their first query. With the builder, they did it on day one.', show: c => <Race t={c.now.race} days={21} every={7} part={1} short="1 day, with the builder" long="21 days, before it" /> },
      { name: 'Today', ms: 12800, say: () => 'That was before ChatGPT. Today I’d start with plain language, and let the answer teach the query.', show: c => <Demo playing={c.playing}><QueryNaturalLanguage /></Demo> },
    ],
  },
  {
    id: 'expansion',
    name: 'Bot defense product',
    says: 'I found a new product in the pieces we already had.',
    facts: 'Senior Product Designer at Signal Sciences, 2019',
    link: study('expansion'),
    chapters: [
      { name: 'The clue', ms: 12500, say: () => 'Customers were bending our firewall to fight bots, writing rules by hand that it was never meant for.', show: c => <Demo product="xp" playing={c.playing}><RuleEditor /></Demo> },
      { name: 'Ready-made', ms: 13200, say: () => 'The expected answer was a separate product. I bet on the platform: ready-made detection, paired with a response.', show: c => <Demo product="xp" playing={c.playing}><SignalChain /></Demo> },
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
      { name: 'See it work', ms: 6000, say: () => 'Dashboards showed teams what was getting through before, and what wasn’t after.', show: c => <Demo product="xp" playing={c.playing}><Dashboards /></Demo> },
      { name: 'One pattern, many kits', ms: 9000, say: () => 'The same three pieces could make the next product too. More kits were underway when the company was acquired.', show: c => <Demo product="xp" playing={c.playing}><Kits /></Demo> },
    ],
  },
  {
    id: 'studio',
    name: 'Design Studio',
    says: 'The studio I built for my team, rebuilt as open source for anyone.',
    facts: 'Open source, designed and built by me',
    link: { label: 'GitHub', href: 'https://github.com/itspatmorgan/design-studio', out: true },
    chapters: [
      { name: 'In use', ms: 28900, say: c => <>This is Design Studio, where I design every day, with prototypes, canvases and notes side by side. I made <Door to={() => c.visit('rua')}>a street in Lisbon</Door> in it.</>, show: c => <StudioReel c={c} /> },
      {
        name: 'One set of parts',
        ms: 14000,
        live: true,
        auto: t => ({ make: Math.min(3, Math.floor(t * 4.6)), corner: Math.round(ramp(t, 0.82, 0.97, 4, 20)) }),
        say: c => (
          <>
            One design system runs through all of it. Make a{' '}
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
      { name: 'For any team', ms: 11000, say: c => <>It began as <Door to={() => c.visit('design-studio')}>a tool for my own team</Door>. Then other designers asked for one, so I rebuilt it from scratch, free and open source.</>, show: c => <Demo wide product="sc" playing={c.playing}><OpenStudio /></Demo> },
    ],
  },
  {
    id: 'rua',
    name: 'Rua dos Azulejos',
    says: 'A street in Lisbon that keeps the real city’s hours.',
    facts: 'Designed and built by me',
    link: { label: 'Walk it yourself', href: `${RUA}/k7m4p9r2v5w8x3z6` },
    chapters: [
      {
        name: 'A day on the street',
        ms: 22000,
        live: true,
        auto: t => ({ hour: Math.round((5.5 + t * 17.5) * 12) / 12, walk: ramp(t, 0, 1, 0, 1) }),
        say: c => (
          <>
            It’s <Scrub value={c.now.hour} min={0} max={24} step={1 / 12} travel={3} round label="The hour" say={clock} room={5} onChange={hour => c.set({ hour })} /> on a street in Lisbon, and {skyAt(c.now.hour)}. The light follows the real city’s.
          </>
        ),
        show: c => <Walk c={c} />,
      },
      { scene: 'film', name: 'Arrive', ms: 8000, say: () => 'You arrive at a wall of tiles, and the street paints its own name.', show: c => <Reel src={rua} poster={ruaStill} from={0} to={8} playing={c.playing} label="Arriving at the street" /> },
      { scene: 'film', name: 'Tile a house', ms: 12000, say: () => 'Pick a tradition and its colors, and tile a house of your own.', show: c => <Reel src={rua} poster={ruaStill} from={8} to={20} playing={c.playing} label="Tiling a house" /> },
      { scene: 'film', name: 'Lift a tile', ms: 5800, say: () => 'Or lift a tile off the wall to read its history.', show: c => <Reel src={rua} poster={ruaStill} from={20} to={26} playing={c.playing} label="Reading a tile’s history" /> },
      {
        name: 'How it’s made',
        ms: 9000,
        live: true,
        say: () => 'Every house is six layers, and its tiles come from seven real traditions. Run your hand along the wall to turn them.',
        show: () => (
          <div className="absolute inset-0 grid gap-6 p-6 max-lg:grid-rows-2 lg:grid-cols-2 lg:gap-12 lg:p-12" data-own>
            <Fit w={520} h={520}>
              <House />
            </Fit>
            <Fit w={520} h={520}>
              <Wall />
            </Fit>
          </div>
        ),
      },
      { name: 'Its sound', ms: 8000, say: () => 'I mixed its sound too, in a mixer I built for it.', show: c => <Reel src={mixer} poster={mixerStill} from={0} to={26} playing={c.playing} label="The street’s sound mixer" /> },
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
        ['Ridgelines', 'ridgelines', 801, 'This is being drawn right now, by a generative art engine I designed and built. Move across it.'],
        ['Harmonograph', 'harmonograph', 164, 'It knows sixteen ways to draw, and every seed is a picture nobody has seen.'],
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
            It draws an original piece for every essay I publish. This one is <Press onClick={() => c.set(drawing(drawn[(drawn.indexOf(c.now.essay) + 1) % drawn.length]))}>{everyEssay[c.now.essay].title}</Press>. <Door to={() => c.visit('writing', 0, { essay: c.now.essay })}>See the essay</Door>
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
            I write to work things out. Each mark is an essay, on the day it came out. Run along them
            {everyEssay[c.now.essay].pattern ? <>, or <Door to={() => c.visit('patterns', 3, drawing(c.now.essay))}>play with its art</Door></> : '.'}
          </>
        ), show: c => <ReadingRoom c={c} /> },
      { name: 'Read one', ms: 20000, live: true, auto: t => ({ read: ramp(t, 0.14, 1, 0, 1) }), say: () => 'One to start with: fifty principles I keep coming back to. It’s all here, so take your time.', show: c => <ReadOne c={c} /> },
    ],
  },
  {
    id: 'mark',
    name: 'Pixel Mark',
    says: 'Four pixels that spell my initial.',
    facts: 'Identity, designed and animated by me',
    link: { label: 'Its story', href: `${SITE}/lab/pixel-mark` },
    chapters: [
      { scene: 'mark', name: 'Four dots', ms: 4200, say: () => 'My mark is four pixels. They’re also four raised dots: the letter P in braille.', show: c => <Mark c={c} at={0} /> },
      { scene: 'mark', name: 'A name', ms: 4600, say: () => 'Seven letters spell my first name.', show: c => <Mark c={c} at={1} /> },
      { scene: 'mark', name: 'A pattern', ms: 5600, say: () => 'Repeated, it makes a pattern that moves.', show: c => <Mark c={c} at={2} /> },
      { scene: 'mark', name: 'An icon', ms: 4000, say: c => <>On a tile, it’s the icon for this site. The P is for <Door to={() => c.visit('portrait')}>Patrick</Door></>, show: c => <Mark c={c} at={3} /> },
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
      { scene: 'room', name: 'Hello', ms: 6500, live: true, say: () => 'I’m Patrick. I design software, I build it, and I write. I’ve never been easy to put in a box.', show: c => <Room c={c} /> },
      {
        name: 'Where I’m from',
        ms: 8500,
        live: true,
        say: () => 'I grew up in Hollidaysburg, Pennsylvania (yes, it’s real), singing in choirs and musicals. Then came philosophy, with time in Spain and Chile.',
        show: c => (
          <div className="absolute inset-0 grid gap-2 bg-background max-lg:grid-rows-3 lg:grid-cols-3">
            {([[hollywood, 'Patrick below the Hollywood sign', [0.25, 0.4]], [dinner, 'Patrick at dinner with chopsticks', [0.55, 0.4]], [airport, 'Patrick at an airport', [0.5, 0.6]]] as const).map(([src, alt, keep]) => (
              <Wind key={src} src={src} alt={alt} keep={[...keep]} onHold={c.hold} className="min-h-0" />
            ))}
          </div>
        ),
      },
      { name: 'One room to the next', ms: 12000, live: true, say: () => 'I went from brand strategy to engineering to design. It looks like pivots. It felt like following the energy from one room to the next.', show: () => <Rooms /> },
      { scene: 'room', name: 'The labyrinth', ms: 12000, live: true, auto: t => ({ wound: t > 0.06 && t < 0.9 }), say: c => <>Ovid’s line is about Daedalus, who invented his way out of a labyrinth. It gave <Door to={() => c.visit('writing')}>Unknown Arts</Door> its name. Press and hold to wind your own.</>, show: c => <Room c={c} /> },
      { name: 'Say hello', ms: 5000, live: true, say: () => 'These days I live in Los Angeles. Come say hello.', show: () => <Hello /> },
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
        say: () => 'The best ideas are shaped in conversation, so I host small gatherings for people who make things.',
        show: c => (
          <Prints
            c={c}
            shots={[
              { src: backyard, alt: 'A backyard conversation circle at a gathering', x: 7, y: 8, w: 40, turn: -2.5 },
              { src: evening, alt: 'An evening gathering of creative people in Los Angeles', x: 53, y: 5, w: 37, turn: 2 },
              { src: patio, alt: 'A small gathering around a patio table', x: 25, y: 46, w: 35, turn: 1.5 },
              { src: park, alt: 'A group selfie from a creative picnic in Los Angeles', x: 60, y: 47, w: 33, turn: -3 },
            ]}
          />
        ),
      },
      { name: 'Dive Club', ms: 9000, live: true, say: c => <>I went on Dive Club to talk about <Door to={() => c.visit('design-studio')}>the prototyping tool I built</Door>, and how I work with it.</>, show: c => <Talk c={c} image={features[0].image} alt={features[0].alt} video="628c4YuxAEM" href={features[0].href} /> },
      { name: 'Maven', ms: 8000, live: true, say: () => 'And more than 600 people signed up when Xinran Ma and I taught others to build one of their own.', show: c => <Talk c={c} image={features[1].image} alt={features[1].alt} href={features[1].href} /> },
    ],
  },
];

/** His living room. It's the same photo at the start of his story and at the end. */
function Room({ c }: { c: Ctl }) {
  return <Wind src={living} alt="Patrick at home on his sofa, with a guitar on the wall" keep={[0.5, c.phone ? 0.5 : 0.52]} self={c.now.wound} from={c.phone ? [0.43, 0.42] : [0.418, 0.32]} hint onHold={c.hold} className="!absolute inset-0" />;
}
