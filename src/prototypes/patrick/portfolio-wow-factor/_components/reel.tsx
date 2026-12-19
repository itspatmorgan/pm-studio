import { useCallback, useEffect, useRef, useState } from 'react';
import { FormatContext } from '@/systems/website/components/case-study';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { usePhone, useReduced } from '@/systems/website/components/theme-hooks';
import { HugeiconsIcon, PauseIcon, PlayIcon } from '@/systems/website/libraries/icons';
import { serif } from './book';
import { SQUARE, WIDE } from './chrome';
import type { Project, Shot } from './reels';
import styles from './wow.module.css';

// A project's reel: the work, large, and one line that names it. It opens on the project's own thumbnail, the live card
// from the site's Work page, then shows the product itself, drawn live, so it stays sharp at any size and follows the
// theme. It plays while it's the thing on screen, cuts between scenes in the page's pixel squares and starts over. A
// press anywhere opens the case study. Reduced motion stays on the thumbnail.

/** How long the thumbnail holds before the first scene. */
const COVER_MS = 5200;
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

/** One scene of the case study, filling whatever holds it. */
function Scene({ shot, product, square }: { shot: Shot; product: string; square: boolean }) {
  return (
    <div inert className={`cs-page ${product} size-full ${FILL}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
      <FormatContext.Provider value={square ? SQUARE : WIDE}>
        <shot.Scene />
      </FormatContext.Provider>
    </div>
  );
}

export function Reel({ project }: { project: Project }) {
  const phone = usePhone();
  const reduced = useReduced();
  const frame = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const { ref: cutRef, cut } = useCut();

  // The large frame tells the first scene; the other two run beneath it.
  const shots = project.shots.slice(0, 1);
  const shot = at ? shots[at - 1] : null;
  const running = playing && onScreen && !reduced;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio >= 0.6), { threshold: [0, 0.6, 1] });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const next = window.setTimeout(() => cut(() => setAt(n => (n + 1) % (shots.length + 1))), shot ? shot.ms : COVER_MS);
    return () => window.clearTimeout(next);
  }, [running, shot, shots.length, cut]);

  return (
    <figure className="group/reel relative">
      <div ref={frame} className={`${styles.lift} relative aspect-square overflow-hidden rounded-md border border-foreground/10 [container-type:inline-size] bg-background md:aspect-[5/3]`}>
        {shot ? (
          <Scene key={at} shot={shot} product={project.product} square={phone} />
        ) : (
          <div className="texture-bg absolute inset-0 flex items-center">
            <div className="relative aspect-[16/9] w-full md:h-full md:aspect-auto">
              <ProjectVisual slug={project.slug} />
            </div>
          </div>
        )}
        <canvas ref={cutRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 size-full text-background" />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 md:mt-5 md:gap-5">
        {project.shots.slice(1).map((s, i) => (
          <div key={i} className={`${styles.lift} relative aspect-square overflow-hidden rounded-md border border-foreground/10 [container-type:inline-size] bg-background md:aspect-[4/3]`}>
            <Scene shot={s} product={project.product} square />
          </div>
        ))}
      </div>
      <figcaption className="mt-5 flex items-baseline gap-x-4">
        {/* The link covers the picture too, so the work itself is the way in. */}
        <a href={`https://itspatmorgan.com/work/${project.slug}`} className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 gap-y-1 before:absolute before:inset-0 before:z-20">
          <span className={`${serif} text-[1.375rem] leading-tight md:text-[1.625rem]`}>{project.name}</span>
          <span className="text-[14px] text-muted-foreground transition-colors group-hover/reel:text-foreground">
            {project.title} <span aria-hidden="true">→</span>
          </span>
        </a>
        {!reduced && (
          <button type="button" onClick={() => setPlaying(p => !p)} aria-label={`${playing ? 'Pause' : 'Play'}: ${project.name}`} className="relative z-30 -m-2 cursor-pointer self-center p-2 text-muted-foreground transition-colors hover:text-foreground">
            <HugeiconsIcon icon={playing ? PauseIcon : PlayIcon} size={15} />
          </button>
        )}
      </figcaption>
    </figure>
  );
}
