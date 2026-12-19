/** @studio-id gj85h8cpyhf18y3r */
import type { ReactNode } from 'react';
import { social } from '@/systems/website/components/site-shell';
import { about, closing, epigraph, hero, newsletter, work, workYears } from '../_components/content';
import { GatherMark, Highlight } from '../_components/marks';
import { TopBar, UAMark, type Demo } from '../_components/chrome';
import { DemoStage, StackedWork } from '../_components/work';
import { Plate } from '../_components/plates';
import { Timeline } from '../_components/timeline';
import styles from '../_components/wow.module.css';

// Slides: the homepage as a deck, one idea per screen, read top to bottom. A cover, the four projects as live demos
// that stack as you scroll, one sentence about the path with the career drawn as a line, Ovid's line for Unknown
// Arts, and a closing. The plates are drawn from the Unknown Arts collages' palette, textures and shapes, never the
// collages themselves.

const serif = `${styles.newsreader} ${styles.balance}`;
const plate = 'aspect-[600/420] shadow-[0_1px_2px_rgb(0_0_0/0.08),0_18px_40px_-20px_rgb(0_0_0/0.35)]';

function Slide({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto flex min-h-[100svh] w-full max-w-[1120px] flex-col items-center justify-center px-6 py-24 text-center sm:px-10 ${className}`}>{children}</section>;
}

function Card(demo: Demo) {
  const w = work.find(x => x.slug === demo.slug)!;
  return (
    <article className="overflow-hidden rounded-[14px] bg-card ring-1 ring-foreground/10 shadow-[0_-16px_48px_-28px_rgb(0_0_0/0.45)]">
      <DemoStage demo={demo} />
      <a href={`https://itspatmorgan.com/work/${w.slug}`} className="flex items-baseline justify-between gap-6 border-t border-foreground/10 px-5 py-4 sm:px-6">
        <span className={`${serif} text-left text-[1.2rem] leading-tight sm:text-[1.45rem]`}>{w.title}</span>
        <span className="hidden shrink-0 text-[13px] text-muted-foreground sm:block">
          {w.company}, {workYears[w.slug]}
        </span>
      </a>
    </article>
  );
}

export default function Slides() {
  const [pivots, energy] = about.rooms.split('following the energy');
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <TopBar className="absolute inset-x-0 top-0 z-10 mx-auto max-w-[1120px] px-6 py-5 sm:px-10" />

      <main>
        <Slide>
          <Plate kind="cover" className={`w-[min(78vw,440px)] ${plate}`} />
          <h1 className={`${serif} mt-14 text-[2.6rem] leading-[1.02] font-[340] tracking-[-0.02em] sm:text-[4.25rem]`}>
            {hero.headlineLead} <em className="font-[300]">{hero.headlineTail}</em>
          </h1>
        </Slide>

        <section className="mx-auto w-full max-w-[1120px] px-4 pb-[20vh] sm:px-10" aria-label="Work">
          <StackedWork card={Card} gap="mb-[18vh]" />
        </section>

        <Slide>
          <blockquote className={`${serif} max-w-[24ch] text-[1.9rem] leading-[1.14] tracking-[-0.015em] sm:text-[2.9rem]`}>
            {pivots}
            <Highlight>following the energy{energy}</Highlight>
          </blockquote>
          <Timeline className="mt-20 w-full max-w-[920px] text-left" />
        </Slide>

        <Slide>
          <Plate kind="arch" className={`w-[min(70vw,340px)] ${plate}`} />
          <p className={`${serif} mt-14 max-w-[20ch] text-[1.9rem] leading-[1.12] italic sm:text-[2.75rem]`}>“{epigraph.english}”</p>
          <p className="mt-4 font-mono text-[11px] text-muted-foreground">{epigraph.source}</p>
          <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="mt-12 inline-flex flex-wrap items-center justify-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            <UAMark className="size-5 rounded-[4px]" />
            <span className={`${styles.newsreader} ${styles.wordmark} whitespace-nowrap text-[15px] text-foreground`}>{newsletter.name}</span>
            <span>· {newsletter.stats} ↗</span>
          </a>
        </Slide>

        <Slide className="min-h-[86svh]">
          <Plate kind="steps" className={`w-[min(64vw,300px)] ${plate}`} />
          <p className={`${serif} mt-14 max-w-[18ch] text-[2.2rem] leading-[1.06] tracking-[-0.02em] sm:text-[3.25rem]`}>{closing}</p>
          <div className="mt-8 flex gap-6 text-[13px] text-muted-foreground">
            <a href="mailto:pm@itspatmorgan.com" className="transition-colors hover:text-foreground">Email</a>
            <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">LinkedIn</a>
            <a href={social.x} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">X</a>
          </div>
        </Slide>
      </main>

      <footer className="mx-auto flex max-w-[1120px] items-center justify-between px-6 pb-8 text-xs text-muted-foreground sm:px-10">
        <span>© {new Date().getFullYear()} Patrick Morgan</span>
        <GatherMark className="h-8 w-5" />
      </footer>
    </div>
  );
}
