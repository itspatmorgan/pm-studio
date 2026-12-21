/** @studio-id nxka8hg11xsxmm9x */
import { useEffect, useRef, useState } from 'react';
import { TopBar } from '../_components/chrome';
import { hero } from '../_components/content';
import { measure, pages } from '../_components/book';
import { scrollParent } from '../_components/work';
import styles from '../_components/wow.module.css';

// The book, scrolled: the same pages as Book, expanded, read top to bottom like an ordinary page. Each page still
// holds one thing and fills the screen; its figures settle and its lines draw themselves as it arrives. The paper
// itself follows the page you're on (it darkens for the street at night and comes back after), and a quiet bar
// along the bottom names the page and its folio.

export default function BookScrolled() {
  const root = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sections = [...el.querySelectorAll<HTMLElement>('[data-page-index]')];
    const scroller = scrollParent(el);
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.55;
      let at = 0;
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top <= mid) at = i;
      });
      setCurrent(at);
      const box = el.getBoundingClientRect();
      setProgress(Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight))));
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
  }, []);

  const go = (index: number) => root.current?.querySelector(`[data-page-index="${index}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const page = pages[current];
  const inverse = !!page.inverse;
  const muted = inverse ? 'text-background/55' : 'text-muted-foreground';

  return (
    <div ref={root} className={`relative min-h-screen transition-colors duration-700 ease-out ${inverse ? 'bg-foreground text-background' : 'bg-background text-foreground'}`}>
      <TopBar inverse={inverse} className={`${measure} absolute inset-x-0 top-0 z-20 py-5`} />

      <main>
        {pages.map((p, i) => (
          <section key={i} data-page-index={i} aria-label={p.title ?? p.head} className={`relative flex flex-col ${i === 0 ? 'h-[100svh] pt-[68px] pb-10' : 'min-h-[100svh] py-14'}`}>
            {i > 0 && (
              <div className={`${measure} text-[13px] transition-colors duration-700 ${p.inverse || !inverse ? muted : 'text-background/55'}`}>
                <span className={`${styles.newsreader} italic`}>{p.title ?? p.head}</span>
              </div>
            )}
            <div className={`flex min-h-0 flex-1 flex-col justify-center ${i === 0 ? '' : 'py-10'}`}>{p.body(go)}</div>
          </section>
        ))}
      </main>

      {/* Where you are: the book's line, the page, and how far through. */}
      <div className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 hidden transition-colors duration-700 sm:block ${muted}`} aria-hidden="true">
        <div className={`h-px ${inverse ? 'bg-background/15' : 'bg-foreground/10'}`}>
          <div className={`h-px ${inverse ? 'bg-background/60' : 'bg-foreground/50'}`} style={{ width: `${progress * 100}%` }} />
        </div>
        <div className={`${measure} flex items-baseline justify-between py-2.5 text-[12px]`}>
          <span className={`${styles.newsreader} text-[13px] italic`}>Patrick Morgan, a designer {hero.headlineTail}</span>
          <span className="flex items-baseline gap-4">
            <span className={`${styles.newsreader} text-[13px] italic`}>{page.title ?? page.head}</span>
            <span className="w-6 text-right font-mono text-[11px]">{page.folio}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
