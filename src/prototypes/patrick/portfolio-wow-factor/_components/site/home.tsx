import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from '@module/prototypes';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { social } from '@/systems/website/components/site-shell';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import portrait from '../../assets/about/portrait.jpg';
import mixer from '../../hosted-media/mixer.mp4';
import mixerStill from '../../hosted-media/mixer.jpg';
import day from '../../hosted-media/rua/street-day.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import night from '../../hosted-media/rua/street-night.webp';
import { serif } from '../book';
import { Loop } from '../clip';
import { epigraph, featured, features } from '../content';
import { Divide } from '../divide';
import { drawings } from '../experiments';
import { COLUMNS, Detail, Details, Item, nameLink, Out, Section } from '../grid';
import { usePatternInks } from '../inks';
import { Intro } from '../intro';
import { clock, lightAt, skyAt } from '../living/figures';
import { Portrait } from '../portrait';
import { House, Wall } from '../rua';
import { Sheet } from '../stage/guide';
import { Cast } from '../stage/hatch';
import { principles } from '../stage/principles';
import { everyEssay } from '../stage/essays';
import { films } from '../stage/films';
import { Player } from '../stage/player';
import { monthOf } from '../stage/scenes';
import wow from '../wow.module.css';
import { useCtl, useStage, wide } from './shell';
import { InUse } from './use';
import { Timeline } from './timeline';
import styles from './site.module.css';

// The home page, laid out as the evolved book is: who he is beside his portrait, a drawing that divides as you pass it and the line
// from Ovid, then a title block for each part of what he does, with every thing named on the left before it's shown on the right.
// The mark plays in the page, the other two projects open over it, and the street keeps Lisbon's hours.

const SITE = 'https://itspatmorgan.com';
export const statement = `${serif} font-[380] tracking-[-0.02em] text-balance`;
export const way = 'underline decoration-foreground/30 underline-offset-[6px] transition-colors hover:decoration-(--pen) group-hover:decoration-(--pen) decoration-2';
const more = 'text-[14px] underline decoration-foreground/25 underline-offset-[5px] hover:decoration-foreground';

function Hero() {
  const still = useReduced();
  const go = (id: string) => document.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <section>
      <div className={wow.sheet}>
        <div className={`${wide} pt-10 pb-12 md:pt-14 md:pb-16`}>
          <h1 className={`${statement} -ml-[0.04em] text-[3.25rem] leading-[1.05] md:text-[clamp(4.5rem,7.6vw,7rem)]`}>Patrick Morgan</h1>
          <p className={`${serif} mt-4 text-[1.375rem] leading-tight italic md:mt-5 md:text-[2rem]`}>A staff product designer who builds.</p>
          <div className={`${COLUMNS} mt-10 gap-y-10! md:mt-11`}>
            <div className="md:col-span-8"><Intro go={go} /></div>
            <div className="relative w-40 max-md:order-first md:col-span-4 md:col-start-9 md:w-full md:max-w-[272px] md:justify-self-end">
              <Cast hatch="cross" />
              <div className={`${styles.stock} ${styles.plate} relative border border-(--pen)`}>
                <Portrait src={portrait} alt="Patrick Morgan" className="aspect-square" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <Divide />
      <div className={`${wow.field} mt-(--brand-section)`}>
        <blockquote className={wide}>
          <p className={`${serif} max-w-[24ch] text-[2rem] leading-[1.08] tracking-[-0.015em] italic md:text-[3.25rem]`}>{epigraph.english}</p>
          <footer className="mt-5 text-[14px] text-muted-foreground">{epigraph.source}</footer>
        </blockquote>
      </div>
    </section>
  );
}

/** A case study's own card, playing as it arrives. */
export function Card({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.dispatchEvent(new MouseEvent('mouseenter'));
      seen.disconnect();
    }, { threshold: 0.6 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="relative">
      <Cast hatch="diagonal" />
      {/* The cards are drawn at 16 by 9, so this is too, with its edge laid over them. */}
      <div ref={ref} data-project-card className="texture-bg relative aspect-[16/9] overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:border after:border-foreground/20">
        <ProjectVisual slug={slug} />
      </div>
    </div>
  );
}

const work = [
  { slug: 'sublime-agents', to: 'site/case-study', name: 'AI agent for email security', says: 'At Sublime, a missed attack now gets a fix in under 2 hours, not days.' },
  { slug: 'query-language', href: `${SITE}/work/query-language`, name: 'Visual query builder', says: 'At JupiterOne, new customers ran their first query in 1 day, not 21.' },
];

function Work() {
  return (
    <div className={`${wide} mt-(--brand-section) grid gap-x-14 gap-y-16 md:mt-20 md:grid-cols-2`}>
      {work.map(w => {
        const inside = (
          <>
            <h3 className={`${serif} text-[1.75rem] leading-[1.12] tracking-[-0.015em] md:text-[2rem]`}><span className={nameLink}>{w.name}</span></h3>
            <p className="mt-2.5 mb-6 text-[16px] leading-relaxed text-pretty text-muted-foreground">{w.says}</p>
            <Card slug={w.slug} />
          </>
        );
        return w.to ? <Link key={w.slug} to={w.to} className="group block">{inside}</Link> : <a key={w.slug} href={w.href} className="group block">{inside}</a>;
      })}
    </div>
  );
}

function Studio() {
  return (
    <div className={`${wide} mt-(--brand-section)`}>
      <div className={`${COLUMNS} items-end`}>
        <div className="md:col-span-7">
          <p className={`${statement} text-[2.25rem] leading-[1.05] md:text-[3.25rem]`}>The prototyping tool I built for my team, now open source</p>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">It began at Sublime, where my team has made hundreds of prototypes in it.</p>
          <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px]">
            <a href={`${SITE}/design-studio`} className={`${styles.button} inline-flex h-11 items-center px-5 transition-opacity hover:opacity-85`}>See Design Studio</a>
            <a href="https://github.com/itspatmorgan/design-studio" target="_blank" rel="noopener noreferrer" className={`${way} inline-flex items-center gap-1`}>GitHub <Out /></a>
          </p>
        </div>
      </div>
      <div className="mt-10 md:mt-16"><InUse /></div>
    </div>
  );
}

/** A project's name, which opens it on its stage. */
function Opens({ id, children }: { id: string; children: ReactNode }) {
  const open = useStage();
  return <button type="button" onClick={() => open(id)} className={`${nameLink} cursor-pointer text-left`}>{children}</button>;
}

const lisbon = () => {
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  return h + m / 60;
};

/** The street in the light it has in Lisbon right now. Run along it and the day goes by. Under it, how it's made. */
function Rua() {
  const open = useStage();
  const [real, setReal] = useState(lisbon);
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setInterval(() => setReal(lisbon()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const at = hour ?? real;
  const l = lightAt(at);
  return (
    <Item
      first
      name={<Opens id="rua">Rua dos Azulejos</Opens>}
      action={<p className={`${serif} mt-6 text-[1.5rem] leading-[1.15] italic`}>It’s {clock(at)} in Lisbon, and {skyAt(at)}.</p>}
      figure={
        <>
          <button
            type="button"
            aria-label="Open Rua dos Azulejos"
            onClick={e => open('rua', e.currentTarget)}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return;
              const box = e.currentTarget.getBoundingClientRect();
              setHour(5 + ((e.clientX - box.left) / box.width) * 18);
            }}
            onPointerLeave={() => setHour(null)}
            className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden border border-foreground/20 sm:aspect-[16/10]"
          >
            {([[day, 1], [golden, l.gold], [dusk, l.blue], [night, l.dark]] as const).map(([src, o]) => (
              <img key={src} src={src} alt="" loading="lazy" className="absolute top-0 left-0 h-full w-auto max-w-none transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: o, transform: 'translateX(-13.6%)' }} />
            ))}
            <span className={`${styles.stock} absolute bottom-4 left-4 px-4 py-2.5 text-[14px]`}>See it move</span>
          </button>
          <Details>
            <Detail name="Each house is six layers"><House /></Detail>
            <Detail name="Seven traditions of tile"><Wall /></Detail>
            <Detail name="A mixer I built for its sound"><Loop src={mixer} poster={mixerStill} label="The street’s sound mixer, playing" className="aspect-square object-cover object-left-top" /></Detail>
          </Details>
        </>
      }
    >
      An interactive street in Lisbon that I designed and built. It keeps the real city’s hours, and you can tile a house on it.
    </Item>
  );
}

const stills = import.meta.glob<string>('../../hosted-media/patterns-sand/*.webp', { eager: true, import: 'default', query: '?url' });

/** Eight of the engine's drawings. Pointing at one draws it live, and pressing it opens the engine on it. */
function Engine() {
  const open = useStage();
  const still = useReduced();
  const root = useRef<HTMLUListElement>(null);
  const dark = useDark(root);
  const inks = usePatternInks();
  const [on, setOn] = useState(-1);
  return (
    <Item
      name={<Opens id="patterns">Pattern Engine</Opens>}
      figure={
        <ul ref={root} className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 md:gap-x-5">
          {drawings.map((d, i) => (
            <li key={d.pattern}>
              <button type="button" aria-label={`Play with ${d.name}`} onPointerEnter={() => setOn(i)} onPointerLeave={() => setOn(-1)} onClick={e => open('patterns', e.currentTarget, 2, { pattern: d.pattern, seed: d.seed })} className="block w-full cursor-pointer text-left">
                <span className="mb-2 block text-[14px] leading-none text-muted-foreground">{d.name}</span>
                <span className="relative block aspect-square overflow-hidden border border-foreground/20">
                  <img src={stills[`../../hosted-media/patterns-sand/${d.pattern}-${dark ? 'dark' : 'light'}.webp`]} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                  {on === i && !still && <PatternArt visual={{ pattern: d.pattern, seed: d.seed }} colors={inks} motion fps={30} />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      }
    >
      A generative art engine I designed and built. It draws an original piece for every essay I publish.
    </Item>
  );
}

const mark = films.find(f => f.id === 'mark')!;
/** Plays right here: it's short, and it says what the mark is better than a still of it would. */
function Mark() {
  const { phone, visit } = useCtl();
  return (
    <Item
      name={<a href={mark.link?.href} className={nameLink}>Pixel Mark</a>}
      figure={<Player inline film={mark} chapters={mark.chapters!} next={mark} from={null} home={() => null} phone={phone} onLeave={() => {}} onClose={() => {}} onNext={() => {}} onVisit={visit} />}
    >
      My own identity, which I designed and animated. It can write the rest of the alphabet, too.
    </Item>
  );
}

/** The way in to the fifty principles: eight of them, each a drawing with the principle it draws under it, on a sheet of sand. */
function Fifty() {
  const some = [10, 5, 31, 32, 41, 24, 49, 14];
  return (
    <Link to="site/principles" aria-label="See all 50 principles" className={`${styles.stock} group block p-5 sm:p-8`}>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-4">
        {some.map((i, k) => (
          <li key={i} className={k > 5 ? 'max-sm:hidden' : ''}>
            <span className="block border border-current/50 p-2 transition-colors group-hover:border-current"><Sheet i={i} t={0.85} className="w-full" /></span>
            <span className={`${serif} mt-2.5 block text-[1.0625rem] leading-[1.2] text-balance`}>{principles[i].title}</span>
          </li>
        ))}
      </ul>
    </Link>
  );
}

// Good ones to begin with, which the timeline sets taller.
const picks = featured.slice(0, 6).map(f => everyEssay.findIndex(e => e.slug === f.slug)).filter(i => i >= 0);

/** Every essay on a timeline, and under it a few to begin with. Pointing at one of those shows where it falls. */
function Essays() {
  const [lit, setLit] = useState<number | null>(null);
  return (
    <div>
      <p className="text-[14px] text-muted-foreground">Every essay, by date<span className="[@media(hover:none)]:hidden">. Point at a line to see which, and click to read it.</span><span className="[@media(hover:hover)]:hidden">. Tap a line to see which.</span></p>
      <div className="mt-2"><Timeline picks={picks} lit={lit} /></div>
      <p className="mt-12 text-[14px] text-muted-foreground">Good ones to start with</p>
      <ul className="mt-3 border-b border-foreground/20">
        {picks.map(i => (
          <li key={i} className="border-t border-foreground/20">
            <a href={`${SITE}/writing/${everyEssay[i].slug}`} onPointerEnter={p => p.pointerType === 'mouse' && setLit(i)} onPointerLeave={() => setLit(null)} onFocus={() => setLit(i)} onBlur={() => setLit(null)} className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-4">
              <span className="min-w-0 flex-1 basis-72">
                <span className={`${serif} block text-[1.375rem] leading-[1.2] decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{everyEssay[i].title}</span>
                <span className="mt-1 block text-[15px] leading-snug text-pretty text-muted-foreground">{everyEssay[i].about}</span>
              </span>
              <span className="text-[14px] text-muted-foreground tabular-nums">{monthOf(everyEssay[i].date)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Writing() {
  return (
    <>
      <Item
        first
        name={<Link to="site/writing" className={nameLink}>Unknown Arts</Link>}
        action={<a href={social.newsletter} target="_blank" rel="noopener noreferrer" className={`${styles.button} inline-flex h-11 items-center gap-1.5 px-5 text-[15px] transition-opacity hover:opacity-85`}>Subscribe <Out /></a>}
        figure={<Essays />}
      >
        My newsletter on how design, craft and building are changing with AI. 193 essays, read by 7,700+ people.
      </Item>
      <Item
        name={<Link to="site/principles" className={nameLink}>What I believe about making things</Link>}
        action={<Link to="site/principles" className={more}>See all 50 →</Link>}
        figure={<Fifty />}
      >
        50 principles I’ve written down, each with a drawing you can play with.
      </Item>
      <Item
        name="Interviews and features"
        figure={
          <ul>
            {features.map(f => (
              <li key={f.href} className="border-t border-foreground/20 last:border-b">
                <a href={f.href} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 py-4">
                  <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
                    <span className={`${serif} text-[1.25rem]`}><span className="decoration-foreground/40 underline-offset-4 group-hover:underline">{f.title}</span></span>
                    <span className="text-[14px] text-muted-foreground">{f.sub}</span>
                  </span>
                  <Out size={16} className="text-muted-foreground transition-colors group-hover:text-foreground" />
                </a>
              </li>
            ))}
          </ul>
        }
      />
    </>
  );
}

export function HomePage() {
  return (
    <>
      <Hero />
      <Section part="work" title="Work" hatch="diagonal" side={<Link to="site/work" className={more}>All work →</Link>}><Work /></Section>
      <Section part="design-studio" title="Design Studio" hatch="dots"><Studio /></Section>
      <Section part="projects" title="Independent projects" hatch="grid">
        <Rua />
        <Engine />
        <Mark />
      </Section>
      <Section part="writing" title="Writing" hatch="ruled" side={<Link to="site/writing" className={more}>All writing →</Link>}><Writing /></Section>
    </>
  );
}
