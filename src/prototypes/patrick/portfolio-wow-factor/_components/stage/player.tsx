import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as Click } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon, PauseIcon, PlayIcon, ReplayIcon } from '@/systems/website/libraries/icons';
import { serif } from '../book';
import { link, Out } from '../grid';
import wow from '../wow.module.css';
import { rest, type Ctl, type Film, type Knobs } from './knobs';
import styles from './stage.module.css';

// A film, seen whole: one frame in the middle of the page, its sentence on top of it, and its steps underneath, by name. Each
// sentence comes first, then the picture moves, so there's never something to read and something to watch at once. It plays by
// itself, and the arrows beside the frame and the steps under it go anywhere in it. Taking hold of anything stops it there.

type Box = { x: number; y: number; w: number; h: number };
const OPEN = 640;
/** How long a sentence has to itself before its picture moves. */
const LEAD = 1100;
const turn = 'grid size-14 shrink-0 cursor-pointer place-items-center border border-foreground/25 bg-background transition-colors hover:border-foreground hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-25';

export function Player({ film, next, from, home, tour, phone, at: start = 0, to, onLeave, onClose, onNext, onVisit }: { onLeave: () => void; film: Film; at?: number; to?: Partial<Knobs>; onVisit: Ctl['visit']; next: Film; from: Box | null; home: () => Box | null; tour: boolean; phone: boolean; onClose: () => void; onNext: () => void }) {
  const still = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const outline = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  /** Whether it's the article that's being read, and the film is out of sight above. */
  const reading = () => !!film.article && (scroller.current?.scrollTop ?? 0) > window.innerHeight * 0.45;
  const fills = useRef<(HTMLElement | null)[]>([]);
  const clock = useRef(0);
  const [at, setAt] = useState(start);
  // Come to for one thing in particular, it waits on that.
  const [playing, setPlaying] = useState(!still && !to);
  const [ended, setEnded] = useState(false);
  const [round, setRound] = useState(0);
  const [beat, setBeat] = useState(0);
  // Whether the picture is moving yet.
  const [rolling, setRolling] = useState(false);
  const begin = film.chapters[start].auto?.(still ? 1 : 0);
  const [now, setNow] = useState<Knobs>({ ...rest, ...begin, ...to });
  const chapter = film.chapters[at];
  const last = film.chapters.length - 1;

  const go = useCallback(
    (i: number, run = !still) => {
      clock.current = 0;
      const beats = film.chapters[i].beats;
      setBeat(still && beats ? beats.length - 1 : 0);
      setRolling(false);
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
    let wait = clock.current > 0 ? 0 : LEAD + (at === start && round === 0 ? OPEN : 0);
    let set: Partial<Knobs> = {};
    const tick = (t: number) => {
      const dt = before ? Math.min(60, t - before) : 0;
      before = t;
      if (wait > 0) wait -= dt;
      else {
        if (clock.current === 0) setRolling(true);
        clock.current += dt;
      }
      const part = Math.min(1, clock.current / chapter.ms);
      const el = fills.current[at];
      if (el) el.style.transform = `scaleX(${part})`;
      if (chapter.beats) setBeat(Math.max(0, chapter.beats.findLastIndex(b => b.at <= clock.current)));
      const want = chapter.auto?.(part);
      if (want && Object.entries(want).some(([k, v]) => set[k as keyof Knobs] !== v)) {
        set = want;
        setNow(k => ({ ...k, ...want }));
      }
      if (part < 1) raf = requestAnimationFrame(tick);
      else if (at < last) go(at + 1);
      else {
        setPlaying(false);
        setEnded(true);
        if (tour) onEnd.current();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, chapter, go, last, playing, round, tour]);

  // It opens out of the thing on the table that was picked, and goes back into it.
  const leaving = useRef(false);
  /** The frame, laid over a thing on the table. */
  const over = (b: Box) => {
    const at = frame.current?.getBoundingClientRect();
    return at ? `translate(${b.x + b.w / 2 - at.x - at.width / 2}px, ${b.y + b.h / 2 - at.y - at.height / 2}px) scale(${b.w / at.width}, ${b.h / at.height})` : 'none';
  };
  useLayoutEffect(() => {
    const el = stage.current;
    scroller.current?.focus({ preventScroll: true });
    if (!el || still) return;
    el.animate({ opacity: [0, 1] }, { duration: from ? 260 : 380, easing: 'ease' });
    // What's drawn is measured as it opens, so it has to be its own size from the start. Only an empty frame flies out of the
    // thing that was picked, and the picture comes up in it as it lands. A page just rises into place.
    if (film.page) frame.current?.animate({ transform: ['translateY(28px)', 'none'] }, { duration: OPEN, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    else if (from) {
      outline.current?.animate({ transform: [over(from), 'none'], opacity: [1, 1] }, { duration: OPEN, easing: 'cubic-bezier(0.5, 0, 0.1, 1)' });
      frame.current?.animate({ opacity: [0, 0, 1] }, { duration: OPEN + 160, easing: 'ease' });
    }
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
    if (!film.page) frame.current?.animate({ transform: ['none', over(to)] }, { duration: 440, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' });
    el.animate({ opacity: [1, 1, 0] }, { duration: 460, easing: 'ease', fill: 'forwards' }).onfinish = onClose;
  }, [film, home, onClose, onLeave, still]);

  const toggle = useCallback(() => (ended ? go(0, true) : setPlaying(p => !p)), [ended, go]);
  const forward = useCallback(() => (at < last ? go(at + 1) : onNext()), [at, go, last, onNext]);
  const back = useCallback(() => go(Math.max(0, at - 1)), [at, go]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const on = e.target as HTMLElement;
      const busy = on.closest?.('[role="slider"], input, textarea');
      if (e.key === 'Escape') close();
      else if (film.page || reading()) return;
      else if (e.key === ' ' && !on.closest?.('button, a, [role="slider"]')) toggle();
      else if (e.key === 'ArrowRight' && !busy) forward();
      else if (e.key === 'ArrowLeft' && !busy) back();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [back, close, film, forward, toggle]);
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
    playing: playing && rolling,
    cam: chapter.beats?.[beat]?.cam,
    pose: !chapter.beats?.[beat]?.desk ? 'in' : rolling ? 'front' : 'side',
    still,
    phone,
  };
  const press = (e: Click) => {
    if (chapter.live || (e.target as HTMLElement).closest('a, button, [data-own]')) return;
    toggle();
  };
  const doing = ended ? 'Play again' : playing ? 'Pause' : 'Play';

  // Without motion there's one picture, so everything said over it is there at once.
  const whole = still && !playing && !!chapter.beats;
  const lines = chapter.beats?.flatMap(b => b.say ?? []) ?? [];
  const said = whole ? [chapter.say(c), ...lines.filter((l, i) => lines.indexOf(l) === i)].map((l, i) => <Fragment key={i}>{l} </Fragment>) : (chapter.beats?.[beat]?.say ?? chapter.say(c));
  const way = 'flex h-full shrink-0 cursor-pointer items-center gap-2.5 px-4 text-[14px] whitespace-nowrap transition-colors lg:px-5';

  const article = useRef<HTMLDivElement>(null);
  const read = () => article.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
  const steps = film.chapters.length;
  const later = (
    <button type="button" className={turn} onClick={forward} aria-label={at < last ? `Forward to ${film.chapters[at + 1].name}` : `Next: ${next.name}`}>
      <HugeiconsIcon icon={ArrowRight01Icon} size={24} />
    </button>
  );
  const earlier = (
    <button type="button" className={turn} onClick={back} disabled={at === 0} aria-label={at ? `Back to ${film.chapters[at - 1].name}` : 'Back'}>
      <HugeiconsIcon icon={ArrowLeft01Icon} size={24} />
    </button>
  );
  const run = (
    <button type="button" className="-ml-3 grid size-11 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-foreground/[0.08]" onClick={toggle} aria-label={doing} title={doing}>
      <HugeiconsIcon icon={ended ? ReplayIcon : playing ? PauseIcon : PlayIcon} size={20} />
    </button>
  );

  return (
    <div ref={stage} tabIndex={-1} role="region" aria-label={film.name} className={styles.stage}>
      <header className="relative z-10 flex h-[52px] !max-w-none shrink-0 items-center justify-between border-b border-foreground/15 bg-background">
        <button type="button" onClick={close} className={`${way} hover:bg-foreground/[0.05]`}>
          {/* The table, seen from above. */}
          <svg viewBox="0 0 18 14" width="18" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M.6.6h6v5h-6zM8.6.6h8.8v7H8.6zM.6 7.6h6v5.8h-6zM8.6 9.6h3.6v3.8H8.6zM14.2 9.6h3.2v3.8h-3.2z" />
          </svg>
          {phone ? 'Back' : 'Table'}
        </button>
        {!phone && (
          <p className="flex min-w-0 flex-1 items-baseline justify-center gap-x-3 px-3 text-[14px] text-muted-foreground">
            <span className="truncate">
              <span className="text-foreground">{film.name}</span>
              {film.facts && <span className="max-xl:hidden"> · {film.facts}</span>}
            </span>
            {film.link && (
              <a href={film.link.href} {...(film.link.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${link} inline-flex shrink-0 items-center gap-1 !text-muted-foreground hover:!text-foreground`}>
                {film.link.label}
                {film.link.out && <Out size={12} />}
              </a>
            )}

          </p>
        )}
        <button type="button" onClick={onNext} aria-label={`Next: ${next.name}`} className={`${way} duration-500 ${ended && !film.page ? 'bg-foreground text-background' : 'hover:bg-foreground/[0.05]'}`}>
          {phone ? 'Next' : `Next: ${next.name}`}
          <HugeiconsIcon icon={ArrowRight01Icon} size={18} className="shrink-0" />
        </button>
      </header>
      {film.page ? (
        <div ref={scroller} tabIndex={-1} className={styles.page} data-own onPointerDown={hold} onWheel={hold}>
          <div ref={frame}>{chapter.show(c)}</div>
        </div>
      ) : (
        <div ref={scroller} tabIndex={-1} className={styles.page} onScroll={() => playing && reading() && hold()}>
        <div className={styles.view} data-more={!!film.article || undefined}>
          <div className={styles.words}>
            <div key={`${at}-${typeof said === 'string' ? said : beat}`} className={`${serif} ${styles.said} leading-[1.25] tracking-[-0.012em] text-balance ${whole ? 'text-[1.0625rem] lg:text-[1.375rem]' : 'text-[1.375rem] lg:text-[clamp(1.5rem,2.1vw,2rem)]'}`}>
              {said}
            </div>
            <span className="sr-only" aria-live="polite">{`${at + 1} of ${steps}. ${chapter.name}`}</span>
          </div>
          <div className={styles.row}>
            {!phone && <div className={styles.before}>{earlier}</div>}
            <div ref={outline} aria-hidden="true" className="pointer-events-none absolute inset-0 border border-foreground/30 bg-background opacity-0" />
            <div ref={frame} className={`${wow.frame} ${styles.frame}`} onClick={press}>
              <div key={chapter.scene ?? `${at}-${round}`} className={styles.scene}>
                {chapter.show(c)}
              </div>
            </div>
            {!phone && <div className={styles.after}>{later}</div>}
          </div>
          <div className={styles.foot}>
            {phone && earlier}
            {!phone && run}
            <div className="min-w-0 flex-1">
              {phone && (
                <p className="truncate pb-1 text-center text-[14px]">
                  <span className="text-muted-foreground tabular-nums">
                    {at + 1} of {steps}
                  </span>{' '}
                  {chapter.name}
                </p>
              )}
              <ol className={styles.steps} aria-label="Steps">
                {film.chapters.map((ch, i) => (
                  <li key={ch.name}>
                    <button type="button" onClick={() => go(i)} aria-label={`${i + 1}. ${ch.name}`} aria-current={i === at ? 'step' : undefined}>
                      <i>
                        <b ref={el => void (fills.current[i] = el)} />
                      </i>
                      {!phone && (
                        <span>
                          <small>{i + 1}</small>
                          {ch.name}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            {phone && run}
            {phone && later}
          </div>
        </div>
        {film.article && (
          <div className="border-t border-foreground/20">
            <button type="button" onClick={read} className={`${styles.more} ${serif} group`}>
              Read the article
              <HugeiconsIcon icon={ArrowDown01Icon} size={20} className="shrink-0 transition-transform group-hover:translate-y-0.5" />
            </button>
            <div ref={article}>{film.article(c)}</div>
          </div>
        )}
        </div>
      )}
    </div>
  );
}
