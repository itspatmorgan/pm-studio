import { useEffect, useRef, type ReactNode } from 'react';
import { FormatContext, type Format } from '@/systems/website/components/case-study';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { work, workYears } from './content';
import { demos, SQUARE, WIDE, type Demo } from './chrome';
import styles from './wow.module.css';

const serif = `${styles.newsreader} ${styles.balance}`;

/** The element that scrolls this page: the window on the site, a wrapper inside Studio's preview. */
export function scrollParent(node: HTMLElement | null): HTMLElement | Window {
  for (let el = node?.parentElement; el; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if (/(auto|scroll)/.test(overflowY) && el.scrollHeight > el.clientHeight) return el;
  }
  return window;
}

/** A case study's live demo, without its tour, at a wide format (square on phones). */
export function DemoStage({ demo, format }: { demo: Demo; format?: Format }) {
  const phone = usePhone();
  const Scene = demo.Scene;
  return (
    <div className={`cs-page ${demo.product} [&_.cs-tour]:!hidden`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
      <FormatContext.Provider value={format ?? (phone ? SQUARE : WIDE)}>
        <Scene />
      </FormatContext.Provider>
    </div>
  );
}

/** One case study: its live demo, laid out for the card, with its caption above. */
export function WorkCard({ demo, index, total }: { demo: Demo; index: number; total: number }) {
  const w = work.find(x => x.slug === demo.slug)!;
  return (
    <article className="overflow-hidden rounded-2xl border border-foreground/10 bg-card shadow-[0_-12px_40px_-24px_rgb(0_0_0/0.35)]">
      <div className="flex flex-col gap-3 px-5 pt-5 pb-4 sm:flex-row sm:items-end sm:justify-between sm:px-7 sm:pt-6">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {w.company} · {workYears[w.slug]}
          </p>
          <h3 className={`${serif} mt-2 max-w-[28ch] text-[1.6rem] leading-[1.08] tracking-[-0.015em] sm:text-[2rem]`}>{w.title}</h3>
        </div>
        <a href={`https://itspatmorgan.com/work/${w.slug}`} className="shrink-0 text-sm text-muted-foreground transition-colors hover:text-foreground">
          Read the case study →
        </a>
      </div>
      <DemoStage demo={demo} />
    </article>
  );
}

/** The work as a stack: each card holds near the top while the next slides up over it, and steps back as it's covered. */
export function StackedWork({ card = (demo, i) => <WorkCard demo={demo} index={i} total={demos.length} />, gap = 'mb-[12vh]' }: { card?: (demo: Demo, index: number) => ReactNode; gap?: string } = {}) {
  const list = useRef<HTMLOListElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const root = list.current;
    if (!root || reduced) return;
    const cards = [...root.querySelectorAll<HTMLElement>('[data-card]')];
    const scroller = scrollParent(root);
    let raf = 0;
    const update = () => {
      raf = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const a = card.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        const covered = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height));
        card.style.transform = `scale(${1 - covered * 0.06})`;
        card.style.filter = `brightness(${1 - covered * 0.12})`;
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);
  return (
    <ol ref={list} className="relative" aria-label="Case studies">
      {demos.map((demo, i) => (
        <li key={demo.slug} className={`sticky ${gap} last:mb-0`} style={{ top: `${24 + i * 14}px` }}>
          <div data-card className={styles.stackCard}>
            {card(demo, i)}
          </div>
        </li>
      ))}
    </ol>
  );
}

