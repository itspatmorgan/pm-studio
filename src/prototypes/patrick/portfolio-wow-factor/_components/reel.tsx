import { useCallback, useEffect, useRef, useState } from 'react';
import { FormatContext } from '@/systems/website/components/case-study';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { HugeiconsIcon, PauseIcon, PlayIcon } from '@/systems/website/libraries/icons';
import { CropMarks, serif } from './book';
import { SQUARE, WIDE } from './chrome';
import { OPEN_MS, type Project } from './reels';
import styles from './wow.module.css';

// A project's reel: one player that walks through the whole case study. Its frames are the product itself, drawn live,
// so it stays sharp at any size and follows the theme. It plays while it's the thing on screen and waits when it isn't,
// cuts between scenes in the page's pixel squares, and ends on the outcome. Reduced motion never starts it: the
// chapters step through it instead.

const STEP = 32;
const COVER = 300;
const UNCOVER = 460;

// Each scene fills the frame edge to edge, whatever stage it was drawn on, without its own captions and controls. The
// scenes' stylesheet is the site's and sits outside Tailwind's layers, so these have to insist.
const FILL = [
  '[&_.cs-scene]:m-0! [&_.cs-scene]:size-full! [&_.cs-scene]:max-w-none!',
  '[&_.cs-stage]:m-0! [&_.cs-stage]:size-full! [&_.cs-stage]:max-w-none! [&_.cs-stage]:rounded-none!',
  '[&_.cs-stage:not(.cs-frame)]:flex [&_.cs-stage:not(.cs-frame)]:items-center [&_.cs-stage:not(.cs-frame)]:justify-center [&_.cs-stage:not(.cs-frame)]:p-[5%]!',
  '[&_.cs-demo]:w-full [&_.cs-tour]:hidden!',
].join(' ');

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

/** Pixel squares that fill the frame in a scattered order, hold while the scene behind changes, then clear. */
function useCut() {
  const ref = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const cut = useCallback((swap: () => void) => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    cancelAnimationFrame(raf.current);
    if (!canvas || !ctx) return swap();
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w;
    canvas.height = h;
    const cols = Math.ceil(w / STEP);
    const rows = Math.ceil(h / STEP);
    const order = Float32Array.from({ length: cols * rows }, () => Math.random());
    ctx.fillStyle = getComputedStyle(canvas).color;
    let start = 0;
    let swapped = false;
    const frame = (now: number) => {
      start ||= now;
      const t = now - start;
      const covering = t < COVER;
      if (!covering && !swapped) {
        swapped = true;
        swap();
      }
      const p = covering ? t / COVER : 1 - (t - COVER) / UNCOVER;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < order.length; i++) {
        const k = Math.max(0, Math.min(1, (p * 1.4 - order[i]) / 0.4));
        if (!k) continue;
        const size = k === 1 ? STEP + 1 : STEP * (5 / 7) * k;
        ctx.fillRect((i % cols) * STEP + (STEP - size) / 2, Math.floor(i / cols) * STEP + (STEP - size) / 2, size, size);
      }
      if (t < COVER + UNCOVER) raf.current = requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    };
    raf.current = requestAnimationFrame(frame);
  }, []);
  return { ref, cut };
}

/** The title card: what the project is, and his part in it. */
function Brief({ project }: { project: Project }) {
  return (
    <div className="flex h-full flex-col justify-between p-[6%]">
      <div>
        <p className={`${serif} max-w-[17ch] text-[length:clamp(1.75rem,6.6cqw,4.75rem)] leading-[1.02] tracking-[-0.022em]`}>{project.title}</p>
        <p className="mt-[3.5%] max-w-[52ch] text-[length:clamp(0.8125rem,1.7cqw,1.0625rem)] leading-relaxed text-pretty text-muted-foreground">{project.subline}</p>
      </div>
      <dl className="grid grid-cols-3 gap-4 border-t border-foreground/15 pt-4 text-[length:clamp(0.6875rem,1.5cqw,0.9375rem)] leading-snug">
        {(['when', 'role', 'team'] as const).map(key => (
          <div key={key}>
            <dt className={`${styles.newsreader} text-muted-foreground italic`}>{{ when: 'When', role: 'Role', team: 'Team' }[key]}</dt>
            <dd className="mt-0.5 text-pretty">{project.brief[key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The last frame: the outcome, and where to go next. */
function Outcome({ project, replay }: { project: Project; replay: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-[6%] text-center">
      <p className={`${serif} max-w-[16ch] text-[length:clamp(1.75rem,7cqw,5rem)] leading-[1.02] tracking-[-0.02em]`}>{project.outcome}</p>
      <div className="relative z-20 mt-[5%] flex items-center gap-6 text-[14px]">
        <a href={`https://itspatmorgan.com/work/${project.slug}`} className="underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground">
          Read the case study
        </a>
        <button type="button" onClick={replay} className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground">
          Watch again
        </button>
      </div>
    </div>
  );
}

export function Reel({ project }: { project: Project }) {
  const phone = usePhone();
  const reduced = useReduced();
  const frame = useRef<HTMLDivElement>(null);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const time = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const busy = useRef(false);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const { ref: cutRef, cut } = useCut();

  // The brief, each scene, then the outcome, which holds.
  const { shots } = project;
  const last = shots.length + 1;
  const lengths = [OPEN_MS, ...shots.map(s => s.ms)];
  const total = lengths.reduce((a, b) => a + b, 0);
  const shot = at >= 1 && at < last ? shots[at - 1] : null;
  const running = playing && onScreen && !reduced && at < last;

  const go = useCallback(
    (next: number) => {
      if (busy.current && !reduced) return;
      const swap = () => {
        elapsed.current = 0;
        busy.current = false;
        setAt(next);
      };
      if (reduced) return swap();
      busy.current = true;
      cut(swap);
    },
    [cut, reduced],
  );

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const before = lengths.slice(0, at).reduce((a, b) => a + b, 0);
    const paint = () => {
      bars.current.forEach((bar, i) => {
        if (bar) bar.style.transform = `scaleX(${i < at ? 1 : i === at ? Math.min(1, elapsed.current / lengths[i]) : 0})`;
      });
      if (time.current) time.current.textContent = `${clock(at >= last ? total : before + elapsed.current)} / ${clock(total)}`;
    };
    paint();
    if (!running) return;
    let raf = 0;
    let then = 0;
    const tick = (now: number) => {
      // A long gap is a tab that was away, not time watched.
      if (then) elapsed.current += Math.min(100, now - then);
      then = now;
      paint();
      if (elapsed.current >= lengths[at]) return go(at + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `lengths` and `total` follow the project, which never changes for a mounted reel.
  }, [at, running, go]);

  const replay = () => {
    setPlaying(true);
    go(0);
  };
  const toggle = () => (at >= last ? replay() : setPlaying(p => !p));
  const control = at >= last ? 'Watch again' : playing ? 'Pause' : 'Play';

  return (
    <div role="group" aria-label={`Reel: ${project.title}`}>
      <div className="mb-8 flex items-baseline justify-between gap-6">
        <p className="flex flex-wrap items-baseline gap-x-4">
          <span className={`${serif} text-[1.5rem] leading-tight tracking-[-0.01em] md:text-[1.75rem]`}>{project.name}</span>
          <span className="text-[13px] text-muted-foreground">{project.title}</span>
        </p>
        <a href={`https://itspatmorgan.com/work/${project.slug}`} className="text-[13px] whitespace-nowrap underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground">
          Case study
        </a>
      </div>
      <div className="relative">
        <CropMarks />
        <div ref={frame} className={`relative aspect-square overflow-hidden border border-foreground/15 [container-type:inline-size] bg-background md:aspect-[5/3]`}>
          {at === 0 && <Brief project={project} />}
          {at >= last && <Outcome project={project} replay={replay} />}
          {shot && (
            <div key={at} inert className={`cs-page ${project.product} size-full ${FILL}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
              <FormatContext.Provider value={phone ? SQUARE : WIDE}>
                <shot.Scene />
              </FormatContext.Provider>
            </div>
          )}
          <canvas ref={cutRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-background" />
          {at < last && !reduced && (
            <button type="button" onClick={toggle} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-20 flex cursor-pointer items-center justify-center">
              {!playing && (
                <span className="flex size-16 items-center justify-center rounded-full bg-foreground text-background">
                  <HugeiconsIcon icon={PlayIcon} size={24} />
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        {!reduced && (
          <button type="button" onClick={toggle} aria-label={`${control}: ${project.title}`} className="-m-2 cursor-pointer p-2 text-foreground">
            <HugeiconsIcon icon={playing && at < last ? PauseIcon : PlayIcon} size={15} />
          </button>
        )}
        <ol className="flex flex-1 gap-1">
          {lengths.map((ms, i) => (
            <li key={i} style={{ flexGrow: ms }}>
              <button type="button" onClick={() => go(i)} aria-label={i ? shots[i - 1].title : 'The brief'} aria-current={i === at ? 'step' : undefined} className="block w-full cursor-pointer py-2.5">
                <span className="block h-[3px] overflow-hidden bg-foreground/15">
                  <i ref={el => void (bars.current[i] = el)} className="block h-full origin-left bg-foreground" style={{ transform: 'scaleX(0)' }} />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <span ref={time} className="w-[5.5rem] text-right font-mono text-[11px] text-muted-foreground tabular-nums" />
      </div>

      {/* The story under the picture, as a film's subtitles. Two lines are always kept, so nothing moves between scenes. */}
      <div className="mt-2 min-h-[8.5rem] md:min-h-[5.5rem]">
        <p className={`${serif} text-[1.3125rem] leading-snug md:text-[1.5rem]`}>{shot ? shot.title : at ? project.outcome : 'The whole project, in about a minute'}</p>
        <p className="mt-1 max-w-[68ch] text-[14px] leading-relaxed text-pretty text-muted-foreground">{shot?.line}</p>
      </div>
    </div>
  );
}
