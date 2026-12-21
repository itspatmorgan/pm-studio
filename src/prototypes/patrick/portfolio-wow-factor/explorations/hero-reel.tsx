/** @studio-id re2kg0ytrc9nn1x9 */
import { useState } from 'react';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon } from '@/systems/website/libraries/icons';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { CurrentWork, Masthead, hero, work } from '../_components/content';
import styles from '../_components/wow.module.css';

// Concept A from the mood board: one sentence, then the work itself, dealt from a tilted deck like McLane Teitel's
// slides. Every slide is a live case study demo from the site. Arrow keys move through it when the deck has focus;
// nothing advances on its own.

// Where each card rests in the deck, by its distance from the front.
const rest = [
  { x: 0, y: 0, r: 0, s: 1 },
  { x: 3.5, y: -5, r: 3, s: 0.94 },
  { x: -3, y: -9, r: -2.5, s: 0.89 },
  { x: 2, y: -12, r: 1.5, s: 0.85 },
];

export default function HeroReel() {
  const [index, setIndex] = useState(0);
  const reduced = useReduced();
  const count = work.length;
  const go = (step: number) => setIndex(i => (i + step + count) % count);
  const current = work[index];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Masthead />
      <main className="mx-auto w-full max-w-[1136px] px-6 sm:px-8 lg:px-14">
        <section className="pt-8 pb-10 text-center sm:pt-14">
          <h1 className={`${styles.serif} ${styles.balance} mx-auto max-w-[18ch] text-[2.6rem] leading-[0.98] tracking-[-0.02em] sm:text-[3.6rem] lg:text-[4.2rem]`}>
            {hero.headlineLead} <em>{hero.headlineTail}</em>
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-[0.95rem] leading-relaxed text-muted-foreground">
            <CurrentWork />
          </p>
        </section>

        <section aria-roledescription="carousel" aria-label="Selected work" className="pb-24">
          <div
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
              if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
            }}
            className={`${styles.deck} mx-auto aspect-video w-full max-w-[880px] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-8 focus-visible:ring-offset-background`}
          >
            {work.map((w, i) => {
              const depth = (i - index + count) % count;
              const p = rest[depth] ?? rest[rest.length - 1];
              const transform = reduced
                ? 'none'
                : `translate(${p.x}%, ${p.y}%) rotate(${p.r}deg) scale(${p.s})`;
              return (
                <div
                  key={w.slug}
                  className={styles.slide}
                  style={{ transform, zIndex: count - depth, opacity: reduced && depth !== 0 ? 0 : 1 }}
                  aria-hidden={depth !== 0}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}: ${w.title}`}
                >
                  <div className="texture-bg relative h-full w-full overflow-hidden rounded-2xl border border-border bg-card shadow-xl shadow-black/10 dark:shadow-black/40">
                    <ProjectVisual slug={w.slug} />
                    {depth !== 0 && <div className="absolute inset-0 bg-background/25" />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-10 flex w-full max-w-[880px] flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-[34rem] space-y-2" aria-live="polite">
              <div className="font-mono text-xs text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')} · {current.company}
              </div>
              <h2 className={`${styles.serif} text-[1.9rem] leading-[1.02] sm:text-[2.2rem]`}>{current.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{current.summary}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => go(-1)} aria-label="Previous case study" className="flex size-11 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted">
                <HugeiconsIcon icon={ArrowLeft01Icon} size={18} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next case study" className="flex size-11 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted">
                <HugeiconsIcon icon={ArrowRight01Icon} size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
