/** @studio-id 59ayr6x6g9s7zx04 */
import { useState, type ReactNode } from 'react';
import { useSearchParams } from '@module/prototypes';
import { CurrentWork, Masthead, hero, work } from '../_components/content';
import styles from '../_components/wow.module.css';

// The homepage's first screen and Work headings, set in each of the four type directions from the mood board.
// Geist stays for reading in all four; only the display voice changes. Open with ?type=a|b|c|d to share one.

type Direction = {
  id: 'a' | 'b' | 'c' | 'd';
  name: string;
  faces: string;
  headline: (lead: string, tail: string) => ReactNode;
  cardTitle: string;
  cardTitleClass?: string;
};

const directions: Direction[] = [
  {
    id: 'a',
    name: 'Geist, tuned',
    faces: 'Geist 650 · Geist Mono',
    headline: (lead, tail) => (
      <span className="font-[650] tracking-[-0.055em]">{lead} {tail}</span>
    ),
    cardTitle: 'text-[1.35rem] font-semibold tracking-[-0.02em] leading-tight',
  },
  {
    id: 'b',
    name: 'Editorial serif',
    faces: 'Instrument Serif · Geist · Geist Mono',
    headline: (lead, tail) => (
      <span className={`${styles.serif} tracking-[-0.025em]`}>{lead} <em>{tail}</em></span>
    ),
    cardTitle: `${styles.serif} text-[1.9rem] leading-[1.02] tracking-[-0.01em]`,
  },
  {
    id: 'c',
    name: 'Literary',
    faces: 'Newsreader · Geist · Geist Mono',
    headline: (lead, tail) => (
      <span className={`${styles.newsreader} font-[340] tracking-[-0.035em]`}>{lead} <em className="font-[300]">{tail}</em></span>
    ),
    cardTitle: `${styles.newsreader} text-[1.65rem] font-medium leading-[1.08] tracking-[-0.015em]`,
  },
  {
    id: 'd',
    name: 'Playful grotesk',
    faces: 'Bricolage Grotesque · Geist · Geist Mono',
    headline: (lead, tail) => (
      <span className={`${styles.bricolage} font-[700] tracking-[-0.04em] [font-stretch:78%]`}>{lead} {tail}</span>
    ),
    cardTitle: `${styles.bricolage} text-[1.6rem] font-semibold leading-[1.04] tracking-[-0.02em] [font-stretch:90%]`,
  },
];

export default function TypeDirections() {
  const params = useSearchParams();
  const initial = directions.find(d => d.id === params.get('type'))?.id ?? 'b';
  const [current, setCurrent] = useState<Direction['id']>(initial);
  const d = directions.find(x => x.id === current) ?? directions[1];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Masthead />

      <main className="mx-auto w-full max-w-[1136px] px-6 sm:px-8 lg:px-14">
        <section className="pt-10 pb-16 sm:pt-20 sm:pb-24">
          <h1 className={`${styles.balance} max-w-[15ch] text-[3.1rem] leading-[0.95] sm:text-[5rem] lg:text-[6.4rem]`}>
            {d.headline(hero.headlineLead, hero.headlineTail)}
          </h1>
          <div className="mt-8 max-w-[38rem] space-y-4 text-base leading-relaxed sm:mt-10 sm:text-[1.0625rem]">
            <p className="text-foreground/80">{hero.intro}</p>
            <p className="text-muted-foreground"><CurrentWork /></p>
          </div>
        </section>

        <section className="border-t border-border pt-8 pb-20">
          <div className="mb-8 flex items-baseline justify-between">
            <h2 className="text-base font-semibold tracking-tight">Work</h2>
            <span className="font-mono text-xs text-muted-foreground">{work.length} case studies</span>
          </div>
          <ol className="divide-y divide-border">
            {work.map((w, i) => (
              <li key={w.slug} className="grid gap-2 py-6 sm:grid-cols-[3rem_1fr_12rem] sm:gap-6">
                <span className="font-mono text-xs text-muted-foreground tabular-nums sm:pt-2">0{i + 1}</span>
                <div className="space-y-2">
                  <h3 className={d.cardTitle}>{w.title}</h3>
                  <p className="max-w-[36rem] text-sm leading-relaxed text-muted-foreground">{w.summary}</p>
                </div>
                <span className="font-mono text-xs text-muted-foreground sm:pt-2 sm:text-right">{w.company}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {/* Switcher: a floating bar, kept out of the page's own design. */}
      <div className="fixed inset-x-0 bottom-4 z-20 flex justify-center px-4">
        <div role="radiogroup" aria-label="Type direction" className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-popover/95 p-1 shadow-lg backdrop-blur">
          {directions.map(x => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={x.id === current}
              onClick={() => setCurrent(x.id)}
              className={`flex min-h-11 shrink-0 flex-col items-start rounded-lg px-3 py-1.5 text-left transition-colors ${x.id === current ? 'bg-foreground text-background' : 'text-foreground hover:bg-muted'}`}
            >
              <span className="text-sm font-medium">{x.id.toUpperCase()} · {x.name}</span>
              <span className={`hidden font-mono text-[10.5px] sm:block ${x.id === current ? 'text-background/70' : 'text-muted-foreground'}`}>{x.faces}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
