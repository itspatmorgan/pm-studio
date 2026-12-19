import { useEffect, useRef, useState } from 'react';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { serif } from './book';
import { projects } from './reels';
import { Reel } from './reel';
import { scrollParent } from './work';
import styles from './wow.module.css';

// The work, turned on its side. Scrolling down arrives at the first reel and it grows into place; from there the same
// scroll carries the page sideways, one project at a time, and each one rests long enough to watch before the next.
// After the last, the page goes on down. Phones, short windows and reduced motion get the same row to swipe instead.

// In screens of scroll: how long a project rests, and how long the move to the next one takes.
const REST = 0.6;
const MOVE = 0.8;
const TURN = REST + MOVE;
const last = projects.length - 1;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => t * t * (3 - 2 * t);

export function WorkReels({ allWork }: { allWork: string }) {
  const phone = usePhone();
  const reduced = useReduced();
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLOListElement>(null);
  const [tall, setTall] = useState(true);
  const [at, setAt] = useState(0);
  const pinned = !phone && !reduced && tall;

  useEffect(() => {
    const measure = () => setTall(window.innerHeight >= 620);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const el = root.current;
    const track = row.current;
    if (!el || !track) return;
    if (!pinned) {
      track.style.transform = '';
      const onSwipe = () => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        const items = [...track.children] as HTMLElement[];
        setAt(items.reduce((best, item, i) => (Math.abs(item.offsetLeft + item.offsetWidth / 2 - mid) < Math.abs(items[best].offsetLeft + items[best].offsetWidth / 2 - mid) ? i : best), 0));
      };
      onSwipe();
      track.addEventListener('scroll', onSwipe, { passive: true });
      return () => track.removeEventListener('scroll', onSwipe);
    }
    track.scrollLeft = 0;
    const scroller = scrollParent(el);
    let raf = 0;
    const update = () => {
      raf = 0;
      const screen = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      const u = Math.max(0, -top / screen);
      const turn = Math.min(last, Math.floor(u / TURN));
      const pos = Math.min(last, turn + ease(clamp((u - turn * TURN - REST) / MOVE)));
      // The first reel grows as it arrives, so the section draws you in before it turns.
      const arrive = ease(clamp(1 - top / (screen * 0.9)));
      track.style.transform = `translate3d(calc(${-pos} * (var(--reel) + var(--gap))), 0, 0) scale(${0.86 + 0.14 * arrive})`;
      setAt(Math.round(pos));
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
  }, [pinned]);

  const show = (i: number) => {
    const el = root.current;
    const track = row.current;
    if (!el || !track) return;
    if (!pinned) {
      const item = track.children[i] as HTMLElement;
      track.scrollTo({ left: item.offsetLeft - (track.clientWidth - item.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    scrollParent(el).scrollBy({ top: el.getBoundingClientRect().top + (i * TURN + REST / 3) * window.innerHeight, behavior: 'smooth' });
  };

  return (
    <div ref={root} className={styles.work} data-pinned={pinned || undefined} style={pinned ? { height: `calc(100svh * ${1 + last * TURN + REST})` } : undefined}>
      <div className={pinned ? 'sticky top-0 flex h-svh flex-col overflow-hidden' : 'py-16'}>
        <div className={`${styles.workHead} flex flex-wrap items-baseline gap-x-8 gap-y-3 pt-7 pb-6`}>
          <h2 className={`${styles.newsreader} flex items-baseline gap-2.5 text-[1.125rem] italic`}>
            <span className="inline-block size-[6px] -translate-y-[3px] rounded-[1px] bg-foreground" aria-hidden="true" />
            Work
          </h2>
          <nav aria-label="Projects" className="order-last flex w-full gap-x-5 overflow-x-auto md:order-none md:w-auto md:gap-x-6">
            {projects.map((p, i) => (
              <button key={p.slug} type="button" onClick={() => show(i)} aria-current={i === at ? 'true' : undefined} className={`cursor-pointer text-[13px] whitespace-nowrap transition-colors ${i === at ? 'text-foreground underline decoration-1 underline-offset-[6px]' : 'text-muted-foreground hover:text-foreground'}`}>
                {p.name}
              </button>
            ))}
          </nav>
          <a href={allWork} className="ml-auto text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            All work →
          </a>
        </div>
        <ol ref={row} className={`${styles.workRow} ${pinned ? 'flex-1 items-center' : 'snap-x snap-mandatory items-start overflow-x-auto py-8'} flex`}>
          {projects.map((p, i) => (
            <li key={p.slug} inert={pinned && i !== at} className={`shrink-0 snap-center transition-opacity duration-500 ${pinned && i !== at ? 'opacity-40' : ''}`}>
              <h3 className={`${serif} sr-only`}>{p.title}</h3>
              <Reel project={p} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
