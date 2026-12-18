/** @studio-id q2v0d3q052pfe96k */
import { useState, type ReactNode } from 'react';
import { PatternArt } from '@/systems/website/components/pattern-engine';
import { social } from '@/systems/website/components/site-shell';
import { epigraph, hero, newsletter, work, workYears } from './_components/content';
import { GatherMark } from './_components/marks';
import { demos, TopBar, UAMark } from './_components/chrome';
import { DemoStage } from './_components/work';
import { Timeline } from './_components/timeline';
import styles from './_components/wow.module.css';

// The book: the homepage as a well-made book in Edward Tufte's manner, from the architect's desk. A cover, then a few
// plates you'd open to: each project as a numbered figure with a note in the margin, four Pattern Engine drawings as
// small multiples, the career as one line, and Ovid's epigraph on its own page. Little to read; the pages carry it.

const serif = `${styles.newsreader} ${styles.balance}`;
const page = 'mx-auto w-full max-w-[1180px] px-6 sm:px-10';

/** A figure with its note in the margin on wide screens, under it on phones. */
function Figure({ n, note, children }: { n?: number; note: ReactNode; children: ReactNode }) {
  return (
    <figure className="grid gap-4 md:grid-cols-[1fr_200px] md:gap-10">
      <div>{children}</div>
      <figcaption className={`${styles.newsreader} text-[14px] leading-[1.45] text-muted-foreground md:pt-1`}>
        {n !== undefined && <span className="text-foreground italic">Figure {n}. </span>}
        {note}
      </figcaption>
    </figure>
  );
}

const multiples = [
  { pattern: 'subdivision', seed: 31, name: 'Subdivision' },
  { pattern: 'harmonograph', seed: 164, name: 'Harmonograph' },
  { pattern: 'ridgelines', seed: 801, name: 'Ridgelines' },
  { pattern: 'cracks', seed: 52, name: 'Cracks' },
] as const;

export default function Book() {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <TopBar className={`${page} py-5`} />

      <main>
        {/* The cover: a title, a subtitle and one drawing. */}
        <section className={`${page} flex min-h-[calc(100svh-72px)] flex-col justify-center gap-12 py-16`}>
          <div>
            <h1 className={`${serif} text-[3rem] leading-none font-[380] tracking-[-0.02em] sm:text-[4.75rem]`}>Patrick Morgan</h1>
            <p className={`${serif} mt-3 text-[1.5rem] text-muted-foreground italic sm:text-[2rem]`}>A designer {hero.headlineTail}</p>
          </div>
          <Figure note={<>Subdivision, drawn by the Pattern Engine, which makes the art for every Unknown Arts essay.</>}>
            <div className="relative aspect-[16/7] overflow-hidden border border-foreground/15">
              <PatternArt visual={{ pattern: 'subdivision', seed: 31 }} fps={30} />
            </div>
          </Figure>
        </section>

        {/* The plates: the work itself. */}
        <section className={`${page} flex flex-col gap-28 py-24`} aria-label="Work">
          {demos.map((demo, i) => {
            const w = work.find(x => x.slug === demo.slug)!;
            return (
              <Figure
                key={demo.slug}
                n={i + 1}
                note={
                  <>
                    {w.title}. {w.company}, {workYears[w.slug]}.{' '}
                    <a href={`https://itspatmorgan.com/work/${w.slug}`} className="text-foreground underline decoration-foreground/25 underline-offset-[3px] hover:decoration-foreground">
                      Case study
                    </a>
                  </>
                }
              >
                <div className="overflow-hidden border border-foreground/15">
                  <DemoStage demo={demo} />
                </div>
              </Figure>
            );
          })}
        </section>

        {/* Small multiples: four drawings, same size, side by side. */}
        <section className={`${page} py-24`}>
          <Figure n={5} note="Four patterns from the Pattern Engine, still. Each moves when you rest on it.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              {multiples.map(m => (
                <Multiple key={m.name} {...m} />
              ))}
            </div>
          </Figure>
        </section>

        <section className={`${page} py-24`}>
          <Figure n={6} note="Fourteen years, from brand strategy to code to product design.">
            <Timeline className="pt-2" />
          </Figure>
        </section>

        {/* The epigraph, alone on its page. */}
        <section className={`${page} flex min-h-[80svh] flex-col items-center justify-center py-24 text-center`}>
          <p className={`${serif} max-w-[22ch] text-[1.75rem] leading-[1.15] italic sm:text-[2.5rem]`} lang="la">
            {epigraph.latin}
          </p>
          <p className={`${serif} mt-5 text-[1.125rem] text-muted-foreground`}>{epigraph.english}</p>
          <p className="mt-2 font-mono text-[11px] text-muted-foreground">{epigraph.source}</p>
          <a href={social.newsletter} target="_blank" rel="noopener noreferrer" className="mt-14 inline-flex items-center gap-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            <UAMark className="size-5 rounded-[4px]" />
            <span className={`${styles.newsreader} ${styles.wordmark} whitespace-nowrap text-[15px] text-foreground`}>{newsletter.name}</span>
            <span>↗</span>
          </a>
        </section>
      </main>

      <footer className={`${page} flex items-center justify-between border-t border-foreground/10 py-6 text-xs text-muted-foreground`}>
        <span className={`${styles.newsreader} text-[13px] italic`}>Set in Newsreader and Geist. © {new Date().getFullYear()} Patrick Morgan</span>
        <span className="flex items-center gap-5">
          <a href="mailto:pm@itspatmorgan.com" className="hover:text-foreground">Email</a>
          <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">LinkedIn</a>
          <GatherMark className="h-8 w-5" />
        </span>
      </footer>
    </div>
  );
}

function Multiple({ pattern, seed, name }: { pattern: string; seed: number; name: string }) {
  const [on, setOn] = useState(false);
  return (
    <div onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)}>
      <div className="relative aspect-square overflow-hidden border border-foreground/15">
        <PatternArt visual={{ pattern, seed }} motion={on} fps={30} />
      </div>
      <p className={`${styles.newsreader} mt-2 text-[13px] text-muted-foreground italic`}>{name}</p>
    </div>
  );
}
