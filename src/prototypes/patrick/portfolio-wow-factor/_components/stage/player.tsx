import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent as Click } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon, PauseIcon, PlayIcon, ReplayIcon } from '@/systems/website/libraries/icons';
import { serif } from '../book';
import wow from '../wow.module.css';
import { link, Out } from '../grid';
import { Bar } from './page';
import { rest, type Chapter, type Ctl, type Film, type Knobs } from './knobs';
import styles from './stage.module.css';

// A film, seen whole: one frame in the middle of the page, its sentence on top of it, and its steps underneath, by name. Each
// sentence comes first, then the picture moves, so there's never something to read and something to watch at once. It plays by
// itself, and the arrows beside the frame and the steps under it go anywhere in it. Taking hold of anything stops it there.

type Box = { x: number; y: number; w: number; h: number };
const OPEN = 640;
/** How long a sentence has to itself before its picture moves. */
const LEAD = 1100;
const turn = 'grid size-14 shrink-0 cursor-pointer place-items-center border border-foreground/25 bg-background transition-colors hover:border-foreground hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-25';

export function Player({ back: backTo, box = false, inline = false, film, chapters, next, from, home, phone, at: start = 0, to, onLeave, onClose, onNext, onVisit }: { back?: string; /** As a panel over the page it was opened from, in place of the whole window. It keeps to the one film. */ box?: boolean; /** In the page itself, playing while it's on screen. It leaves the page's keys alone. */ inline?: boolean; onLeave: () => void; film: Film; chapters: Chapter[]; at?: number; to?: Partial<Knobs>; onVisit: Ctl['visit']; next: Film; from: Box | null; home: () => Box | null; phone: boolean; onClose: () => void; onNext: () => void }) {
  const still = useReduced();
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const outline = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const clock = useRef(0);
  const [at, setAt] = useState(start);
  // Come to for one thing in particular, it waits on that.
  const [playing, setPlaying] = useState(!still && !to);
  const [seen, setSeen] = useState(!inline);
  useEffect(() => {
    const el = frame.current;
    if (!inline || !el) return;
    const watch = new IntersectionObserver(([e]) => setSeen(e.intersectionRatio >= 0.6), { threshold: [0, 0.6] });
    watch.observe(el);
    return () => watch.disconnect();
  }, [inline]);
  const [ended, setEnded] = useState(false);
  const [round, setRound] = useState(0);
  const [beat, setBeat] = useState(0);
  // Whether the picture is moving yet.
  const [rolling, setRolling] = useState(false);
  const begin = chapters[start].auto?.(still ? 1 : 0);
  const [now, setNow] = useState<Knobs>({ ...rest, ...begin, ...to });
  const chapter = chapters[at];
  const last = chapters.length - 1;

  const go = useCallback(
    (i: number, run = !still) => {
      clock.current = 0;
      const beats = chapters[i].beats;
      setBeat(still && beats ? beats.length - 1 : 0);
      setRolling(false);
      setNow(k => ({ ...k, ...chapters[i].auto?.(still ? 1 : 0) }));
      setAt(i);
      setRound(r => r + 1);
      setEnded(false);
      setPlaying(run);
    },
    [chapters, still],
  );

  // Asked to keep still, a chapter is its last picture, and turns only when it's turned.
  useEffect(() => {
    if (still) go(start, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when that's known
  }, [still]);

  useEffect(() => {
    fills.current.forEach((el, i) => el && (el.style.transform = `scaleX(${i < at ? 1 : i > at ? 0 : Math.min(1, clock.current / chapter.ms)})`));
    if (!playing || !seen) return;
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
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, chapter, go, last, playing, round, seen]);

  // It opens out of the thing on the table that was picked, and goes back into it.
  const leaving = useRef(false);
  /** The frame, laid over a thing on the table. */
  const over = (b: Box) => {
    const at = frame.current?.getBoundingClientRect();
    return at ? `translate(${b.x + b.w / 2 - at.x - at.width / 2}px, ${b.y + b.h / 2 - at.y - at.height / 2}px) scale(${b.w / at.width}, ${b.h / at.height})` : 'none';
  };
  useLayoutEffect(() => {
    const el = stage.current;
    if (inline) return;
    scroller.current?.focus({ preventScroll: true });
    if (!el || still) return;
    el.animate({ opacity: [0, 1] }, { duration: from ? 260 : 380, easing: 'ease' });
    // What's drawn is measured as it opens, so it has to be its own size from the start. Only an empty frame flies out of the
    // thing that was picked, and the picture comes up in it as it lands.
    if (from) {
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
    frame.current?.animate({ transform: ['none', over(to)] }, { duration: 440, easing: 'cubic-bezier(0.4, 0, 0.1, 1)', fill: 'forwards' });
    el.animate({ opacity: [1, 1, 0] }, { duration: 460, easing: 'ease', fill: 'forwards' }).onfinish = onClose;
  }, [home, onClose, onLeave, still]);

  const toggle = useCallback(() => (ended ? go(0, true) : setPlaying(p => !p)), [ended, go]);
  const forward = useCallback(() => {
    if (at < last) go(at + 1);
    else if (!box && !inline) onNext();
  }, [at, box, inline, go, last, onNext]);
  const back = useCallback(() => go(Math.max(0, at - 1)), [at, go]);

  useEffect(() => {
    if (inline) return;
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
  }, [back, close, film, forward, inline, toggle]);
  // Pinching out backs away from it, as pinching in came closer.
  useEffect(() => {
    const el = stage.current;
    if (!el || inline) return;
    let far = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      far = Math.max(0, far + e.deltaY);
      if (far > 40) close();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [close, inline]);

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
    playing: playing && rolling && seen,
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

  const steps = chapters.length;
  const later = (
    <button type="button" className={turn} onClick={forward} disabled={(box || inline) && at === last} aria-label={at < last ? `Forward to ${chapters[at + 1].name}` : box || inline ? 'Forward' : `Next: ${next.name}`}>
      <HugeiconsIcon icon={ArrowRight01Icon} size={24} />
    </button>
  );
  const earlier = (
    <button type="button" className={turn} onClick={back} disabled={at === 0} aria-label={at ? `Back to ${chapters[at - 1].name}` : 'Back'}>
      <HugeiconsIcon icon={ArrowLeft01Icon} size={24} />
    </button>
  );
  const run = (
    <button type="button" className="-ml-3 grid size-11 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-foreground/[0.08]" onClick={toggle} aria-label={doing} title={doing}>
      <HugeiconsIcon icon={ended ? ReplayIcon : playing ? PauseIcon : PlayIcon} size={20} />
    </button>
  );

  return (
    <div ref={stage} tabIndex={inline ? undefined : -1} role={box ? 'dialog' : 'region'} aria-modal={box || undefined} aria-label={film.name} className={`${styles.stage} ${box ? styles.box : inline ? styles.inline : ''}`}>
      {inline ? null : box ? (
        <header className="flex h-14 shrink-0 items-center justify-between gap-6 pl-8 text-[14px]">
          <p className="flex min-w-0 items-baseline gap-x-5">
            <span className={`${serif} truncate text-[1.25rem]`}>{film.name}</span>
            {film.link && (
              <a href={film.link.href} {...(film.link.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${link} inline-flex shrink-0 items-center gap-1`}>
                {film.link.label}
                {film.link.out && <Out size={12} />}
              </a>
            )}
          </p>
          <button type="button" onClick={close} className="flex h-full shrink-0 cursor-pointer items-center gap-2 px-8 transition-colors hover:bg-foreground/[0.06]">
            Close <span aria-hidden="true">×</span>
          </button>
        </header>
      ) : (
        <Bar back={backTo} film={film} next={next} phone={phone} lit={ended} onBack={close} onNext={onNext} />
      )}
      <div ref={scroller} tabIndex={inline ? undefined : -1} className={styles.page}>
        <div className={styles.view}>
          <div className={styles.words}>
            <div key={`${at}-${typeof said === 'string' ? said : beat}`} className={`${serif} ${styles.said} leading-[1.25] tracking-[-0.012em] text-balance ${whole ? 'text-[1.0625rem] lg:text-[1.375rem]' : inline ? 'text-[1.375rem] lg:text-[1.625rem]' : 'text-[1.375rem] lg:text-[clamp(1.5rem,2.1vw,2rem)]'}`}>
              {said}
            </div>
            <span className="sr-only" aria-live={inline ? 'off' : 'polite'}>{`${at + 1} of ${steps}. ${chapter.name}`}</span>
          </div>
          <div className={styles.row}>
            {!phone && !inline && <div className={styles.before}>{earlier}</div>}
            <div ref={outline} aria-hidden="true" className="pointer-events-none absolute inset-0 border border-foreground/30 bg-background opacity-0" />
            <div ref={frame} className={`${wow.frame} ${styles.frame}`} onClick={press}>
              <div key={chapter.scene ?? `${at}-${round}`} className={styles.scene}>
                {chapter.show(c)}
              </div>
            </div>
            {!phone && !inline && <div className={styles.after}>{later}</div>}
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
                {chapters.map((ch, i) => (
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
      </div>
    </div>
  );
}
