/** @studio-id eraqz1r5kvftbfjp */
import { useEffect, useState } from 'react';
import { Link } from '@module/prototypes';
import { Button, button } from '@/systems/paper/components/button';
import { EssayTimeline, everyEssay, monthOf } from '@/systems/paper/components/essay-timeline';
import { FeatherFall } from '@/systems/paper/components/feather-fall';
import { Detail, Details } from '@/systems/paper/components/figure';
import { FirstFeather } from '@/systems/paper/components/first-feather';
import { Films, Loop } from '@/systems/paper/components/film';
import { Cast, trim } from '@/systems/paper/components/hatch';
import { Opens } from '@/systems/paper/components/opens';
import { Passage } from '@/systems/paper/components/ovid';
import { PatternField } from '@/systems/paper/components/pattern-field';
import { InLockup, InRail, InTab, PixelField } from '@/systems/paper/components/pixel-field';
import { PrintedPortrait } from '@/systems/paper/components/portrait';
import { PrincipleDrawing, principles } from '@/systems/paper/components/principle-drawing';
import { COLUMNS, Item, Section, wide } from '@/systems/paper/components/section';
import { social } from '@/systems/paper/components/site-shell';
import { House, Street, Wall } from '@/systems/paper/components/street';
import { useReduced } from '@/systems/paper/components/theme-hooks';
import { caption, nameLink, Out, serif, statement } from '@/systems/paper/components/type';
import { WorkCard } from '@/systems/paper/components/work-card';
import { HugeiconsIcon, StarIcon } from '@/systems/paper/libraries/icons';
import { places } from './_data/films';
import { beginWith, BREAKDOWN, epigraph, features, MARK, MIXER, MY_STUDIO, PATTERNS, REPOSITORY, SITE, STREET } from './_data/site';
import { Intro } from './_components/intro';
import { useStars } from './_components/stars';
import { Site } from './_components/site';
import styles from './_components/site.module.css';
import mixer from './hosted-media/mixer.mp4';
import mixerStill from './hosted-media/mixer.jpg';

// Who he is beside his portrait, where one feather comes to rest as the page opens, a drawing that divides as you pass it and turns into a feather beside the line from Ovid, then a title block for each part of what
// he does, with every thing named on the left before it's shown on the right. Every project is there to be used where it stands. It ends
// on the wings that the line from Ovid is about.

const way = 'underline decoration-foreground/30 decoration-2 underline-offset-[6px] transition-colors hover:decoration-(--pen)';

function Hero() {
  const still = useReduced();
  const go = (id: string) => document.querySelector(`[data-part="${id}"]`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  return (
    <section className={styles.beat}>
      <div className={styles.sheet}>
        <div className={`${wide} pt-[calc(var(--beat)*4.5)] pb-[calc(var(--beat)*2.5)]`}>
          <h1 className={`${statement} ${trim} -ml-[0.04em] text-[3.25rem] md:text-[clamp(4.5rem,7.6vw,7rem)]`}>Patrick Morgan</h1>
          <p className={`${serif} ${trim} mt-[calc(var(--beat)*2)] text-[1.375rem] italic md:text-[2rem]`}>A staff product designer who builds.</p>
          <div className={`${COLUMNS} mt-[calc(var(--beat)*2.5)] gap-y-(--beat)!`}>
            <div className="md:col-span-8"><Intro go={go} /></div>
            <div className="relative w-40 max-md:order-first md:col-span-4 md:col-start-9 md:w-full md:max-w-[272px] md:self-start md:justify-self-end">
              <Cast hatch="cross" />
              <div className="relative border border-(--pen)">
                <PrintedPortrait alt="Patrick Morgan" className="aspect-square" />
              </div>
              <FeatherFall />
            </div>
          </div>
        </div>
      </div>
      <FirstFeather>
        <blockquote className={wide}>
          <p className={`${serif} ${trim} max-w-[24ch] text-[2rem] leading-[1.08]! tracking-[-0.015em] italic md:text-[3.25rem]`}>{epigraph.english}</p>
          <footer className={`${caption} ${trim} mt-(--beat) not-italic`}>{epigraph.source}</footer>
        </blockquote>
      </FirstFeather>
    </section>
  );
}

const work = [
  { slug: 'sublime-agents', to: 'case-studies/sublime-agents', name: 'AI agent for email security', says: 'At Sublime, a missed attack now gets a fix in under 2 hours, not days.' },
  { slug: 'query-language', to: 'case-studies/query-language', name: 'Visual query builder', says: 'At JupiterOne, new customers ran their first query in 1 day, not 21.' },
] as const;

function Work() {
  return (
    <div className={`${wide} mt-(--section) grid gap-x-14 max-md:gap-y-(--item) md:grid-cols-2`}>
      {work.map(w => (
        // Name, result and card share their rows, so the two cards stay level when one result runs longer.
        <Link key={w.slug} to={w.to} className="group block md:row-span-3 md:grid md:grid-rows-subgrid md:gap-y-0">
          <h3 className={`${serif} text-[1.75rem] leading-[1.12] tracking-[-0.015em] md:text-[2rem]`}><span className={nameLink}>{w.name}</span></h3>
          <p className="mt-2.5 mb-7 text-[16px] leading-[1.5] text-pretty">{w.says}</p>
          <WorkCard of={w.slug} />
        </Link>
      ))}
    </div>
  );
}

function Studio() {
  const stars = useStars();
  return (
    <div className={`${wide} mt-(--section)`}>
      <div className={`${COLUMNS} items-end`}>
        <div className="md:col-span-7">
          <p className={`${statement} text-[2.25rem] leading-[1.05] [text-box:trim-end_cap_alphabetic] md:text-[3.25rem]`}>The prototyping tool I built for my team, now open source</p>
        </div>
        <div className="md:col-span-4 md:col-start-9">
          {/* It stands on the last line of the words, and ends where the film does. */}
          <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px] whitespace-nowrap md:flex-row-reverse md:flex-nowrap">
            <Link to="design-studio" className={button()}>About Design Studio</Link>
            <a href={REPOSITORY} target="_blank" rel="noopener noreferrer" aria-label={`Design Studio on GitHub${stars ? `, ${stars} stars` : ''}`} className="group inline-flex items-center gap-2.5">
              <span className={`${way} inline-flex items-center gap-1`}>GitHub <Out /></span>
              {stars && <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums"><HugeiconsIcon icon={StarIcon} size={14} aria-hidden="true" />{stars}</span>}
            </a>
          </p>
        </div>
      </div>
      <div className="mt-10 md:mt-16"><Films places={places} note="My own studio, where new features start" opens={<Opens name="My studio" label="Open my studio" {...MY_STUDIO} />} /></div>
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
      name="Rua dos Azulejos"
      figure={
        <>
          <Street now={real} hour={hour} onHour={setHour} opens={<Opens name="Rua dos Azulejos" label="Visit the street" {...STREET} />} />
          <Details>
            <Detail name="Each house is six layers"><Opens name="The street, taken apart" {...BREAKDOWN}><House /></Opens></Detail>
            <Detail name="Seven traditions of tile"><Wall /></Detail>
            <Detail name="A mixer I built for its sound"><Opens name="Sound mixer" {...MIXER}><Loop src={mixer} poster={mixerStill} label="The street’s sound mixer, playing" className="aspect-square object-cover object-left-top" /></Opens></Detail>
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
    <Item name="Pattern Engine" figure={<PatternField opens={search => <Opens name="Pattern Engine" label="Open the workbench" {...PATTERNS(search)} />} />}>
      A generative art engine I designed and built. It draws an original piece for every essay I publish.
    </Item>
  );
}

function Mark() {
  return (
    <Item
      name="Pixel Mark"
      figure={
        <>
          <PixelField opens={<Opens name="Pixel Mark" label="Open the workbench" {...MARK} />} />
          <Details>
            <Detail name="In a browser’s tab"><InTab /></Detail>
            <Detail name="Beside my name"><InLockup /></Detail>
            <Detail name="As a sidebar’s control"><InRail /></Detail>
          </Details>
        </>
      }
    >
      My own logo, which I designed and animated. It began as the letter P in braille: four dots that hold together at any size, in any style.
    </Item>
  );
}

/** Eight of the fifty principles, the ones about making things well. Each draws itself as it's come to, and runs along under the pointer. */
function Fifty() {
  return (
      <ul className="grid grid-cols-2 gap-x-2.5 gap-y-8 sm:grid-cols-4 md:gap-x-3">
      {[34, 5, 27, 22, 13, 29, 11, 45].map(i => (
        <li key={i}>
          <PrincipleDrawing i={i} className="grid aspect-square place-items-center border border-foreground/20" />
          <p className={`${caption} mt-3 leading-[1.3]!`}>{principles[i].title}</p>
        </li>
      ))}
    </ul>
  );
}

// The ones to begin with.
const picks = beginWith.map(slug => everyEssay.findIndex(e => e.slug === slug)).filter(i => i >= 0);

/** Every essay on a timeline, and under it the ones to begin with. */
function Essays() {
  return (
    <div>
      <figure>
        {/* The first year’s line is on the baseline of the title beside it. A phone leaves room over them for the name. */}
        <div className="max-md:pt-10 md:-mt-[23px]"><EssayTimeline /></div>
        <figcaption className={`${caption} mt-3 pl-11 lg:pl-14`}>{everyEssay.length} essays, each on the day it came out</figcaption>
      </figure>
      <ul className="mt-10 border-b border-foreground/20">
        {picks.map(i => (
          <li key={i} className="border-t border-foreground/20">
            <a href={`${SITE}/writing/${everyEssay[i].slug}`} className="group flex items-baseline justify-between gap-x-8 py-4">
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
    // Each of these ends in a list, so it takes as much room as a section does to tell one from the next.
    <div className="[--item:var(--section)]">
      <Item
        first
        name="Unknown Arts"
        action={
          <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px]">
            <Button href={social.newsletter} out>Subscribe <Out /></Button>
            <Link to="writing" className={way}>All {everyEssay.length} essays →</Link>
          </p>
        }
        figure={<Essays />}
      >
        I write a newsletter about how AI is changing design. 7,700+ people read it.
      </Item>
      <Item
        name="50 principles for makers"
        action={<Link to="principles" className={button()}>See all 50</Link>}
        figure={<Fifty />}
      >
        How I work, from a lifetime of making things. Writing is how I put it into words.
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
      >
        Conversations about Design Studio and designing with AI.
      </Item>
    </div>
  );
}

export default function Home() {
  return (
    <Site in="home">
      <Hero />
      <Section part="work" title="Work" hatch="diagonal"><Work /></Section>
      <Section part="design-studio" title="Design Studio" hatch="dots"><Studio /></Section>
      <Section part="projects" title="Independent projects" hatch="grid">
        <Rua />
        <Patterns />
        <Mark />
      </Section>
      <Section part="writing" title="Writing" hatch="ruled"><Writing /></Section>
      <Passage of="wings" />
    </Site>
  );
}
