import { useCallback, useEffect, useRef, useState } from 'react';
import { FormatContext } from '@/systems/website/components/case-study';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { HugeiconsIcon, PauseIcon, PlayIcon } from '@/systems/website/libraries/icons';
import { CropMarks, serif } from './book';
import { SQUARE, WIDE } from './chrome';
import type { Project } from './reels';

// A project's reel: one player that walks through the whole case study. Its frames are the product itself, drawn live,
// so it stays sharp at any size and follows the theme. It plays while it's the thing on screen and waits when it isn't,
// cuts between scenes in the page's pixel squares, and starts over when it ends. It opens on the product, never on a
// title: the project's name and story stand beside it. Reduced motion never starts it; the chapters step through it.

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

  const { shots } = project;
  const lengths = shots.map(s => s.ms);
  const total = lengths.reduce((a, b) => a + b, 0);
  const shot = shots[at];
  const running = playing && onScreen && !reduced;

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
      if (time.current) time.current.textContent = `${clock(before + elapsed.current)} / ${clock(total)}`;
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
      if (elapsed.current >= lengths[at]) return go((at + 1) % lengths.length);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // `lengths` and `total` follow the project, which never changes for a mounted reel.
  }, [at, running, go]);

  const toggle = () => setPlaying(p => !p);

  return (
    <div role="group" aria-label={`Reel: ${project.title}`}>
      <div className="relative">
        <CropMarks />
        <div ref={frame} className={`relative aspect-square overflow-hidden border border-foreground/15 [container-type:inline-size] bg-background md:aspect-[5/3]`}>
          <div key={at} inert className={`cs-page ${project.product} size-full ${FILL}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
            <FormatContext.Provider value={phone ? SQUARE : WIDE}>
              <shot.Scene />
            </FormatContext.Provider>
          </div>
          <canvas ref={cutRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-background" />
          {!reduced && (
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
          <button type="button" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'}: ${project.title}`} className="-m-2 cursor-pointer p-2 text-foreground">
            <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={15} />
          </button>
        )}
        <ol className="flex flex-1 gap-1">
          {lengths.map((ms, i) => (
            <li key={i} style={{ flexGrow: ms }}>
              <button type="button" onClick={() => go(i)} aria-label={shots[i].title} aria-current={i === at ? 'step' : undefined} className="block w-full cursor-pointer py-2.5">
                <span className="block h-[3px] overflow-hidden bg-foreground/15">
                  <i ref={el => void (bars.current[i] = el)} className="block h-full origin-left bg-foreground" style={{ transform: 'scaleX(0)' }} />
                </span>
              </button>
            </li>
          ))}
        </ol>
        <span ref={time} className="w-[5.5rem] text-right font-mono text-[11px] text-muted-foreground tabular-nums" />
      </div>

      <p className={`${serif} mt-1 min-h-[2lh] text-[1.375rem] leading-snug md:min-h-[1lh] md:text-[1.625rem]`}>{shot.title}</p>
    </div>
  );
}
