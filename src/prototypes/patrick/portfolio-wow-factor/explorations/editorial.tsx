/** @studio-id t5r94vgvs0jrvpwk */
import type { ReactNode } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { social } from '@/systems/website/components/site-shell';
import { CurrentWork, epigraph, hero, newsletter, studioUrl, work, workYears } from '../_components/content';
import { GatherMark, Highlight } from '../_components/marks';
import { demos, ThemeToggle, UAMark, useLocalTime, type Demo } from '../_components/chrome';
import { DemoStage } from '../_components/work';
import { Timeline } from '../_components/timeline';
import styles from '../_components/wow.module.css';

// Editorial minimal (after Andrew Aquino's site): small type in one narrow column, the work at a wider measure as a
// run of live demos on quiet panels, each with a small caption, and the brand only in small places: the braille P
// gathered from paper by the clock, a gold underline on one line, the Unknown Arts mark and Ovid's line.

const text = 'mx-auto w-full max-w-[600px] px-5 sm:px-0';
const wide = 'mx-auto w-full max-w-[1040px] px-5 sm:px-8';

function Pill({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="rounded-full border border-foreground/15 px-2.5 py-[3px] text-xs text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
    >
      {children}
    </a>
  );
}

function WorkPanel({ demo }: { demo: Demo }) {
  const w = work.find(x => x.slug === demo.slug)!;
  return (
    <figure>
      <div className="overflow-hidden rounded-xl bg-foreground/[0.04] ring-1 ring-foreground/[0.07] ring-inset">
        <DemoStage demo={demo} />
      </div>
      <figcaption className="mx-auto mt-3 flex max-w-[600px] items-baseline justify-between gap-4 text-xs text-muted-foreground">
        <span>
          <span className="font-mono text-[11px]">[{w.company}]</span> <span className="text-foreground">{w.title}</span>, {workYears[w.slug]}
        </span>
        <a href={`https://itspatmorgan.com/work/${w.slug}`} className="hidden shrink-0 transition-colors hover:text-foreground sm:inline">
          Case study →
        </a>
      </figcaption>
    </figure>
  );
}

export default function Editorial() {
  const time = useLocalTime(true);
  const [before, after] = hero.intro.split('turn ideas into useful, well-crafted things');
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <header className={`${text} flex items-center justify-between pt-8 text-[13px]`}>
        <a href="https://itspatmorgan.com" className="flex items-center gap-2 font-medium">
          <Logo className="size-5" />
          Patrick Morgan
        </a>
        <nav aria-label="Main" className="flex items-center gap-4 text-muted-foreground">
          <a href="https://itspatmorgan.com/work" className="transition-colors hover:text-foreground">Work</a>
          <a href="https://itspatmorgan.com/writing" className="transition-colors hover:text-foreground">Writing</a>
          <a href="https://itspatmorgan.com/about" className="transition-colors hover:text-foreground">About</a>
          <ThemeToggle className="-mr-2 size-8" />
        </nav>
      </header>

      <main>
        <section className={`${text} pt-24 pb-20 sm:pt-32`}>
          <p className={`${styles.newsreader} text-[1.125rem] leading-[1.5]`}>
            {hero.headlineLead} {hero.headlineTail} {before}
            <Highlight>turn ideas into useful, well-crafted things</Highlight>
            {after}
          </p>
          <p className={`${styles.newsreader} mt-3 text-[1.125rem] leading-[1.5] text-muted-foreground`}>
            <CurrentWork />
          </p>
          <div className="mt-6 flex flex-wrap gap-1.5">
            <Pill href="mailto:pm@itspatmorgan.com">Email</Pill>
            <Pill href={social.linkedin}>LinkedIn</Pill>
            <Pill href={social.x}>X</Pill>
            <Pill href={studioUrl}>Playground ↗</Pill>
          </div>
        </section>

        <section className={`${wide} flex flex-col gap-20`} aria-label="Work">
          {demos.map(demo => (
            <WorkPanel key={demo.slug} demo={demo} />
          ))}
        </section>

        <section className={`${text} pt-28`} aria-label="Roles">
          <Timeline />
        </section>

        <section className={`${text} pt-20 pb-28`}>
          <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="group flex gap-3">
            <UAMark className="mt-0.5 size-6 rounded-[5px]" />
            <span className="text-[13px] leading-snug">
              <span className={`${styles.newsreader} ${styles.wordmark} whitespace-nowrap text-[15px]`}>{newsletter.name}</span>
              <span className="text-muted-foreground"> · {newsletter.stats} ↗</span>
              <span className={`${styles.newsreader} mt-1 block text-muted-foreground italic transition-colors group-hover:text-foreground`}>
                “{epigraph.english}” Ovid
              </span>
            </span>
          </a>
        </section>
      </main>

      {/* Where Patrick is right now: the mark (gathered from paper as it comes into view), the city and the clock. */}
      <footer className={`${text} flex items-center gap-3 border-t border-foreground/10 py-6 text-[13px] text-muted-foreground`}>
        <GatherMark className="h-8 w-5" />
        <span>Los Angeles</span>
        <span className="font-mono text-[11px] tabular-nums">{time || '—'}</span>
        <span className="flex-1" />
        <span className="text-xs">© {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
