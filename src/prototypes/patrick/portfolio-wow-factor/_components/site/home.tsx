import { useEffect, useRef, useState } from 'react';
import { Link } from '@module/prototypes';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { social } from '@/systems/website/components/site-shell';
import { useReduced } from '@/systems/website/components/theme-hooks';
import portrait from '../../assets/about/portrait.jpg';
import mixer from '../../hosted-media/mixer.mp4';
import mixerStill from '../../hosted-media/mixer.jpg';
import { serif, STUDIO } from '../book';
import { Loop } from '../clip';
import { epigraph, featured, features } from '../content';
import { Divide } from '../divide';
import { caption, COLUMNS, Detail, Details, Item, nameLink, Out, Section } from '../grid';
import { Intro } from '../intro';
import { Portrait } from '../portrait';
import { House, RUA, Wall } from '../rua';
import { Plate } from '../stage/guide';
import { Cast } from '../stage/hatch';
import { principles } from '../stage/principles';
import { everyEssay } from '../stage/essays';
import { films } from '../stage/films';
import { Player } from '../stage/player';
import { monthOf } from '../stage/scenes';
import wow from '../wow.module.css';
import { useCtl, wide } from './shell';
import { Engine, Street } from './play';
import { InUse } from './use';
import { Timeline } from './timeline';
import styles from './site.module.css';

// The home page, laid out as the evolved book is: who he is beside his portrait, a drawing that divides as you pass it and the line
// from Ovid, then a title block for each part of what he does, with every thing named on the left before it's shown on the right.
// Every project is there to be used where it stands, and the street keeps Lisbon's hours.

const SITE = 'https://itspatmorgan.com';
const ENGINE = `${STUDIO}/prototypes/vjwrvf5t8z1cbwy3/artifacts/tc3b4fm8y98jv6nx`;
export const statement = `${serif} font-[380] tracking-[-0.02em] text-balance`;
export const way = 'underline decoration-foreground/30 underline-offset-[6px] transition-colors hover:decoration-(--pen) group-hover:decoration-(--pen) decoration-2';
const more = 'text-[14px] underline decoration-foreground/25 underline-offset-[5px] hover:decoration-foreground';

function Hero() {
  const still = useReduced();
  const go = (id: string) => document.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <section className={styles.beat}>
      <div className={wow.sheet}>
        <div className={`${wide} pt-[calc(var(--beat)*2.5)] pb-[calc(var(--beat)*2.5)]`}>
          <h1 className={`${statement} ${wow.trim} -ml-[0.04em] text-[3.25rem] md:text-[clamp(4.5rem,7.6vw,7rem)]`}>Patrick Morgan</h1>
          <p className={`${serif} ${wow.trim} mt-[calc(var(--beat)*2)] text-[1.375rem] italic md:text-[2rem]`}>A staff product designer who builds.</p>
          <div className={`${COLUMNS} mt-[calc(var(--beat)*2.5)] gap-y-(--beat)!`}>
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
          <p className={`${serif} ${wow.trim} max-w-[24ch] text-[2rem] leading-[1.08]! tracking-[-0.015em] italic md:text-[3.25rem]`}>{epigraph.english}</p>
          <footer className={`${caption} ${wow.trim} mt-(--beat) not-italic`}>{epigraph.source}</footer>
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

const lisbon = () => {
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
  return h + m / 60;
};

/** The street in the light it has in Lisbon right now, to walk along. Under it, how it's made. */
function Rua() {
  const [real, setReal] = useState(lisbon);
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setInterval(() => setReal(lisbon()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <Item
      first
      name={<a href={`${RUA}/k7m4p9r2v5w8x3z6`} className={nameLink}>Rua dos Azulejos</a>}
      figure={
        <>
          <Street now={real} hour={hour} onHour={setHour} />
          <Details>
            <Detail name="Each house is six layers"><House /></Detail>
            <Detail name="Seven traditions of tile"><Wall /></Detail>
            <Detail name="A mixer I built for its sound"><Loop src={mixer} poster={mixerStill} label="The street’s sound mixer, playing" className="aspect-square object-cover object-left-top" /></Detail>
          </Details>
        </>
      }
    >
      An interactive street in Lisbon that I designed and built. It keeps the real city’s hours.
    </Item>
  );
}

function Patterns() {
  return (
    <Item name={<a href={ENGINE} className={nameLink}>Pattern Engine</a>} figure={<Engine />}>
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

/** Eight of the fifty principles. Each draws itself as it's come to, and runs along under the pointer. */
function Fifty() {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-4">
      {[10, 5, 31, 32, 41, 24, 49, 14].map(i => (
        <li key={i}>
          <Plate i={i} />
          <p className={`${serif} mt-3 text-[1.0625rem] leading-[1.2] text-balance`}>{principles[i].title}</p>
        </li>
      ))}
    </ul>
  );
}

// The ones to begin with, which the timeline sets taller.
const picks = featured.slice(0, 6).map(f => everyEssay.findIndex(e => e.slug === f.slug)).filter(i => i >= 0);
const tick = 'inline-block w-[3px] bg-(--pen)';

/** Every essay on a timeline, and under it the ones to begin with. Pointing at one of those shows where it falls. */
function Essays() {
  const [lit, setLit] = useState(picks[0]);
  return (
    <div>
      <figure>
        <div className="pt-16"><Timeline picks={picks} lit={lit} /></div>
        <figcaption className={`${caption} mt-3 flex gap-x-6 pl-11 lg:pl-14`}>
          <span><i aria-hidden="true" className={`${tick} mr-2 h-2.5 w-px!`} />{everyEssay.length} essays since 2022</span>
          <span><i aria-hidden="true" className={`${tick} mr-2 h-3.5`} />The ones below</span>
        </figcaption>
      </figure>
      <h4 className={`${serif} mt-12 text-[1.25rem] leading-none`}>Start here</h4>
      <ul className="mt-5 border-b border-foreground/20">
        {picks.map(i => (
          <li key={i} className="border-t border-foreground/20">
            <a href={`${SITE}/writing/${everyEssay[i].slug}`} onPointerEnter={p => p.pointerType === 'mouse' && setLit(i)} onFocus={() => setLit(i)} className="group flex items-baseline justify-between gap-x-8 py-4">
              <span className={`${serif} text-[1.25rem] leading-[1.2] text-balance decoration-foreground/40 decoration-1 underline-offset-4 group-hover:underline`}>{everyEssay[i].title}</span>
              <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{monthOf(everyEssay[i].date)}</span>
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
        I write a newsletter about how AI is changing design. 7,700+ people read it.
      </Item>
      <Item
        name={<Link to="site/principles" className={nameLink}>50 principles of Unknown Arts</Link>}
        action={<Link to="site/principles" className={more}>See all 50 →</Link>}
        figure={<Fifty />}
      />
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
        <Patterns />
        <Mark />
      </Section>
      <Section part="writing" title="Writing" hatch="ruled" side={<Link to="site/writing" className={more}>All writing →</Link>}><Writing /></Section>
    </>
  );
}
