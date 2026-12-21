/** @studio-id dkmrnt5b6trzswyt */
import { useCallback, useEffect, useRef, useState } from 'react';
import { TopBar } from '../_components/chrome';
import { hero } from '../_components/content';
import { InkTurn, type InkTurnHandle } from '../_components/ink';
import { measure, pages } from '../_components/book';
import styles from '../_components/wow.module.css';

// The book, turned page by page: arrow keys, scroll or swipe turn it through an ink wipe in the mark's pixels.
// Its pages live in _components/book.tsx, shared with Book, scrolled.

/** Whether an element inside the page can still scroll that way, so a gesture scrolls it rather than turning. */
function canScroll(target: EventTarget | null, dy: number) {
  for (let el = target as HTMLElement | null; el && !el.dataset?.book; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(el).overflowY)) {
      if (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
      if (dy < 0 && el.scrollTop > 0) return true;
    }
  }
  return false;
}

export default function BookExpanded() {
  const [index, setIndex] = useState(0);
  const ink = useRef<InkTurnHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const quietUntil = useRef(0);
  const at = useRef(0);
  at.current = index;

  const go = useCallback((next: number) => {
    const to = Math.max(0, Math.min(pages.length - 1, next));
    if (busy.current || to === at.current) return;
    busy.current = true;
    ink.current?.play(to > at.current ? 1 : -1, () => setIndex(to)).then(() => {
      busy.current = false;
      quietUntil.current = Math.max(quietUntil.current, performance.now() + 250);
    }) ?? (setIndex(to), (busy.current = false));
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let sum = 0;
    let last = 0;
    const onWheel = (e: WheelEvent) => {
      if (canScroll(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      // A trackpad keeps sending a fling after the turn; wait for it to go quiet before the next one.
      if (busy.current || now < quietUntil.current) {
        quietUntil.current = Math.max(quietUntil.current, now + 220);
        sum = 0;
        return;
      }
      if (now - last > 180) sum = 0;
      last = now;
      sum += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(sum) > 40) {
        go(at.current + (sum > 0 ? 1 : -1));
        sum = 0;
      }
    };
    let touch: { x: number; y: number } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const dx = touch.x - e.changedTouches[0].clientX;
      const dy = touch.y - e.changedTouches[0].clientY;
      touch = null;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(d) < 50 || canScroll(e.target, d)) return;
      go(at.current + (d > 0 ? 1 : -1));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return;
      const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
      if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(pages.length - 1);
      else if (next) go(at.current + next);
      else return;
      e.preventDefault();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, [go]);

  const page = pages[index];
  const muted = page.inverse ? 'text-background/55' : 'text-muted-foreground';
  return (
    <div ref={root} data-book="true" className={`relative h-[100svh] overflow-hidden transition-colors duration-0 ${page.inverse ? 'bg-foreground text-background' : 'bg-background text-foreground'}`}>
      <TopBar inverse={page.inverse} className={`${measure} absolute inset-x-0 top-0 z-20 py-5`} />

      {/* The page you're on. Only it is drawn, so its figures draw in each time you arrive. */}
      <div key={index} className="absolute inset-0 flex flex-col pt-[68px] pb-[52px]">
        <div className={`${measure} pt-2 text-[13px] ${muted}`}>
          <span className={`${styles.newsreader} italic`}>{page.title ?? page.head}</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto py-6">{page.body(go)}</div>
      </div>

      {/* Where you are, and the way on: the book's line, the page's folio, and turns either way. */}
      <div className={`absolute inset-x-0 bottom-0 z-20 ${muted}`}>
        <div className={`${measure} flex items-center justify-between gap-4 py-3 text-[12px]`}>
          <span className={`${styles.newsreader} hidden text-[13px] italic sm:inline`}>Patrick Morgan, a designer {hero.headlineTail}</span>
          <span className="flex items-center gap-1">
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous page" className="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:text-current disabled:opacity-30">
              ←
            </button>
            <span className="w-16 text-center font-mono text-[11px] tabular-nums">
              {page.folio} <span className="opacity-50">/ {pages[pages.length - 1].folio}</span>
            </span>
            <button type="button" onClick={() => go(index + 1)} disabled={index === pages.length - 1} aria-label="Next page" className="inline-flex size-8 items-center justify-center rounded-md transition-colors hover:text-current disabled:opacity-30">
              →
            </button>
          </span>
        </div>
      </div>

      <InkTurn ref={ink} />
    </div>
  );
}
