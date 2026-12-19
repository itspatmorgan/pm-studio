import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent as Click } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon, PauseIcon, PlayIcon, ReplayIcon } from '@/systems/website/libraries/icons';
import { serif } from '../book';
import { link, Out } from '../grid';
import { rest, type Ctl, type Film, type Knobs } from './knobs';
import styles from './stage.module.css';

// A film and the bar that plays it. It starts by itself, says one sentence at a time along the bottom, and ends on its last
// picture. Taking hold of anything, on the stage or in the sentence, stops it there; play carries on.

type Box = { x: number; y: number; w: number; h: number };
const OPEN = 640;
const icon = 'inline-grid size-9 cursor-pointer place-items-center text-foreground transition-colors hover:bg-foreground/[0.08] disabled:cursor-default disabled:opacity-25';

export function Player({ film, next, from, home, tour, phone, at: start = 0, to, onLeave, onClose, onNext, onVisit }: { onLeave: () => void; film: Film; at?: number; to?: Partial<Knobs>; onVisit: Ctl['visit']; next: Film; from: Box | null; home: () => Box | null; tour: boolean; phone: boolean; onClose: () => void; onNext: () => void }) {
  const still = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const clock = useRef(0);
  const [at, setAt] = useState(start);
  // Come to for one thing in particular, it waits on that.
  const [playing, setPlaying] = useState(!still && !to);
  const [ended, setEnded] = useState(false);
  const [round, setRound] = useState(0);
  const begin = film.chapters[start].auto?.(still ? 1 : 0);
  const [now, setNow] = useState<Knobs>({ ...rest, ...begin, ...to });
  const chapter = film.chapters[at];
  const last = film.chapters.length - 1;

  const go = useCallback(
    (i: number, run = !still) => {
      clock.current = 0;
      setNow(k => ({ ...k, ...film.chapters[i].auto?.(still ? 1 : 0) }));
      setAt(i);
      setRound(r => r + 1);
      setEnded(false);
      setPlaying(run);
    },
    [film, still],
  );

  // Asked to keep still, a chapter is its last picture, and turns only when it's turned.
  useEffect(() => {
    if (still) go(start, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when that's known
  }, [still]);

  const onEnd = useRef(onNext);
  useEffect(() => {
    onEnd.current = onNext;
  });
  useEffect(() => {
    fills.current.forEach((el, i) => el && (el.style.transform = `scaleX(${i < at ? 1 : i > at ? 0 : Math.min(1, clock.current / chapter.ms)})`));
    if (!playing) return;
    let raf = 0;
    let before = 0;
    // It waits for the stage to open before it starts.
    let wait = at === start && round === 0 && clock.current === 0 ? OPEN : 0;
    let set: Partial<Knobs> = {};
    const frame = (t: number) => {
      const dt = before ? Math.min(60, t - before) : 0;
      before = t;
      if (wait > 0) wait -= dt;
      else clock.current += dt;
      const part = Math.min(1, clock.current / chapter.ms);
      const el = fills.current[at];
      if (el) el.style.transform = `scaleX(${part})`;
      const want = chapter.auto?.(part);
      if (want && Object.entries(want).some(([k, v]) => set[k as keyof Knobs] !== v)) {
        set = want;
        setNow(k => ({ ...k, ...want }));
      }
      if (part < 1) raf = requestAnimationFrame(frame);
      else if (at < last) go(at + 1);
      else {
        setPlaying(false);
        setEnded(true);
        if (tour) onEnd.current();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [at, chapter, go, last, playing, round, tour]);

  // It opens out of the thing on the table that was picked, and goes back into it.
  const leaving = useRef(false);
  const cut = (b: Box) => {
    const el = stage.current;
    return el ? `inset(${b.y}px ${el.offsetWidth - b.x - b.w}px ${el.offsetHeight - b.y - b.h}px ${b.x}px)` : 'inset(0)';
  };
  useLayoutEffect(() => {
    const el = stage.current;
    el?.focus({ preventScroll: true });
    if (!el || still) return;
    if (from) el.animate({ clipPath: [cut(from), 'inset(0px 0px 0px 0px)'], opacity: [0, 1, 1] }, { duration: OPEN, easing: 'cubic-bezier(0.5, 0, 0.1, 1)' });
    else el.animate({ opacity: [0, 1] }, { duration: 380, easing: 'ease' });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, as it opens
  }, []);
  const close = useCallback(() => {
    const el = stage.current;
    const to = home();
    if (leaving.current) return;
    leaving.current = true;
    setPlaying(false);
    onLeave();
    if (!el || !to || still) return onClose();
    const out = el.animate({ clipPath: ['inset(0px 0px 0px 0px)', cut(to)], opacity: [1, 1, 0] }, { duration: 460, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' });
    out.onfinish = onClose;
  }, [home, onClose, onLeave, still]);

  const toggle = useCallback(() => (ended ? go(0, true) : setPlaying(p => !p)), [ended, go]);
  const forward = useCallback(() => (at < last ? go(at + 1) : onNext()), [at, go, last, onNext]);
  const back = useCallback(() => go(clock.current > 1500 || at === 0 ? at : at - 1), [at, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const on = e.target as HTMLElement;
      const busy = on.closest?.('[role="slider"], input, textarea');
      if (e.key === 'Escape') close();
      else if (e.key === ' ' && !on.closest?.('button, a, [role="slider"]')) toggle();
      else if (e.key === 'ArrowRight' && !busy) forward();
      else if (e.key === 'ArrowLeft' && !busy) back();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [back, close, forward, toggle]);
  // Pinching out backs away from it, as pinching in came closer.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let far = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      far = Math.max(0, far + e.deltaY);
      if (far > 40) close();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [close]);

  const hold = () => {
    setPlaying(false);
  };
  const c: Ctl = {
    now,
    set: to => {
      hold();
      setNow(k => ({ ...k, ...to }));
    },
    hold,
    visit: onVisit,
    playing,
    still,
    phone,
  };
  const press = (e: Click) => {
    if (chapter.live || (e.target as HTMLElement).closest('a, button, [data-own]')) return;
    toggle();
  };
  const doing = ended ? 'Play again' : playing ? 'Pause' : 'Play';

  const play = (
    <div className="flex items-center">
      <button type="button" className={icon} onClick={back} aria-label="Back">
        <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
      </button>
      <button type="button" className={icon} onClick={toggle} aria-label={doing} title={doing}>
        <HugeiconsIcon icon={ended ? ReplayIcon : playing ? PauseIcon : PlayIcon} size={18} />
      </button>
      <button type="button" className={icon} onClick={forward} aria-label="Forward">
        <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
      </button>
    </div>
  );
  const table = (
    <button type="button" onClick={close} className="group flex shrink-0 cursor-pointer items-center gap-2.5 text-[14px] whitespace-nowrap max-lg:px-4 lg:border-r lg:border-foreground/20 lg:px-6 lg:hover:bg-foreground/[0.05]">
      {/* The table, seen from above. */}
      <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M.6.6h6v5h-6zM8.6.6h8.8v7H8.6zM.6 7.6h6v5.8h-6zM8.6 9.6h3.6v3.8H8.6zM14.2 9.6h3.2v3.8h-3.2z" />
      </svg>
      Table
    </button>
  );
  const onward = (
    <button type="button" onClick={onNext} aria-label={`Next: ${next.name}`} className={`flex shrink-0 cursor-pointer items-center justify-between gap-4 text-left text-[14px] transition-colors duration-500 max-lg:px-4 lg:w-[232px] lg:border-l lg:border-foreground/20 lg:px-6 ${ended ? 'bg-foreground text-background' : 'lg:hover:bg-foreground/[0.05]'}`}>
      <span className="min-w-0 leading-snug">
        <span className={`block text-[12px] max-lg:hidden ${ended ? 'text-background/70' : 'text-muted-foreground'}`}>Next</span>
        <span className="block">{phone ? 'Next' : next.name}</span>
      </span>
      <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="shrink-0" />
    </button>
  );

  return (
    <>
      <div ref={stage} tabIndex={-1} role="region" aria-label={film.name} className={styles.stage} onClick={press}>
        <div key={chapter.scene ?? `${at}-${round}`} className={styles.scene}>
          {chapter.show(c)}
        </div>
      </div>
      <footer className={`${styles.bar} absolute inset-x-0 bottom-0 z-30 flex border-t border-foreground/20 bg-background max-lg:flex-col`} style={{ height: 'var(--bar)' }}>
        <ol className={styles.reel} aria-label="Chapters">
          {film.chapters.map((ch, i) => (
            <li key={ch.name} style={{ flex: `${Math.max(ch.ms, 6000)} 1 0` } as CSSProperties}>
              <button type="button" onClick={() => go(i)} aria-label={`${i + 1}. ${ch.name}`} aria-current={i === at ? 'step' : undefined}>
                <i>
                  <b ref={el => void (fills.current[i] = el)} />
                </i>
                <span>{ch.name}</span>
              </button>
            </li>
          ))}
        </ol>
        {!phone && table}
        <div className="flex min-w-0 flex-1 flex-col justify-center px-4 lg:px-7">
          <p className="flex items-baseline gap-x-3 text-[13px] leading-5 text-muted-foreground">
            <span className="truncate">
              <span className="text-foreground">{film.name}</span>
              {film.facts && <span className="max-lg:hidden"> · {film.facts}</span>}
            </span>
            {film.link && (
              <a href={film.link.href} {...(film.link.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${link} inline-flex shrink-0 items-center gap-1 !text-muted-foreground hover:!text-foreground`}>
                {film.link.label}
                {film.link.out && <Out size={12} />}
              </a>
            )}
          </p>
          <div key={at} className={`${serif} mt-1 max-w-[74ch] text-[1.125rem] leading-[1.34] text-pretty lg:text-[1.375rem]`}>
            {chapter.say(c)}
          </div>
          <span className="sr-only" aria-live="polite">
            {chapter.name}
          </span>
        </div>
        {phone ? (
          <div className="flex h-12 shrink-0 items-stretch justify-between border-t border-foreground/20">
            {table}
            <div className="flex items-center">{play}</div>
            {onward}
          </div>
        ) : (
          <>
            <div className="flex shrink-0 items-center px-5">{play}</div>
            {onward}
          </>
        )}
      </footer>
    </>
  );
}
