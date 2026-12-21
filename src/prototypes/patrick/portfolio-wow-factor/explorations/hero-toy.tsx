/** @studio-id r9dnwsymenxf55er */
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { ProjectVisual } from '@/systems/website/components/project-card';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import { CurrentWork, Masthead, hero, work } from '../_components/content';
import styles from '../_components/wow.module.css';

// Concept B from the mood board: the braille P as a toy. Each of the mark's four pixels is built from smaller cells
// that move away from the pointer and spring home, over the dot field the homepage already has. Scatter throws them
// apart; they always find their way back. Reduced motion draws the mark at rest and ignores the pointer.

// The mark's four pixels on its 28-unit grid (Logo in the Website system): top left, top right, middle left, bottom left.
const PIXELS = [
  [8, 4.5],
  [15, 4.5],
  [8, 11.5],
  [8, 18.5],
] as const;
const SUB = 5; // cells per pixel side
const GRID_ORIGIN = { x: 8, y: 4.5, w: 12, h: 19 }; // the pixels' bounds, used to centre the mark

type Cell = { hx: number; hy: number; x: number; y: number; vx: number; vy: number };

function Toy({ onScatterRef }: { onScatterRef: MutableRefObject<(() => void) | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);
  const dark = useDark();
  const reduced = useReduced();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ink = inkRef.current ? getComputedStyle(inkRef.current).color : '#1d1b18';
    const accent = accentRef.current ? getComputedStyle(accentRef.current).color : '#c9a227';

    let w = 0, h = 0, unit = 0, ox = 0, oy = 0, dpr = 1;
    let cells: Cell[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The mark fills about 70% of the stage's height.
      unit = Math.min((h * 0.7) / GRID_ORIGIN.h, (w * 0.8) / GRID_ORIGIN.w);
      ox = w / 2 - (GRID_ORIGIN.x + GRID_ORIGIN.w / 2) * unit;
      oy = h / 2 - (GRID_ORIGIN.y + GRID_ORIGIN.h / 2) * unit;
      const previous = cells;
      cells = [];
      const step = 5 / SUB;
      for (const [px, py] of PIXELS)
        for (let r = 0; r < SUB; r++)
          for (let c = 0; c < SUB; c++) {
            const hx = ox + (px + c * step + step / 2) * unit;
            const hy = oy + (py + r * step + step / 2) * unit;
            const i = cells.length;
            const old = previous[i];
            // First layout: start slightly loosened, so the mark settles once (faint, per the site's load-motion rule).
            const start = old ? { x: old.x, y: old.y } : reduced ? { x: hx, y: hy } : { x: hx + (Math.random() - 0.5) * unit * 3, y: hy + (Math.random() - 0.5) * unit * 3 };
            cells.push({ hx, hy, x: start.x, y: start.y, vx: 0, vy: 0 });
          }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // The dot field: the homepage's halo, brighter near the pointer.
      const gap = Math.max(14, unit * 0.9);
      for (let y = gap / 2; y < h; y += gap)
        for (let x = gap / 2; x < w; x += gap) {
          const d = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) : 9999;
          const near = Math.max(0, 1 - d / 180);
          ctx.globalAlpha = (dark ? 0.12 : 0.1) + near * 0.35;
          ctx.fillStyle = near > 0.55 ? accent : ink;
          ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
        }
      ctx.globalAlpha = 1;
      ctx.fillStyle = ink;
      const size = (5 / SUB) * unit * 0.86;
      const radius = size * 0.18;
      for (const cell of cells) {
        const away = Math.min(1, Math.hypot(cell.x - cell.hx, cell.y - cell.hy) / (unit * 4));
        ctx.fillStyle = away > 0.35 ? accent : ink;
        ctx.beginPath();
        ctx.roundRect(cell.x - size / 2, cell.y - size / 2, size, size, radius);
        ctx.fill();
      }
    };

    const tick = () => {
      let moving = false;
      const reach = unit * 3.2;
      for (const cell of cells) {
        if (pointer.active) {
          const dx = cell.x - pointer.x;
          const dy = cell.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < reach && d > 0.01) {
            const push = (1 - d / reach) * 2.4;
            cell.vx += (dx / d) * push;
            cell.vy += (dy / d) * push;
          }
        }
        cell.vx += (cell.hx - cell.x) * 0.045;
        cell.vy += (cell.hy - cell.y) * 0.045;
        cell.vx *= 0.82;
        cell.vy *= 0.82;
        cell.x += cell.vx;
        cell.y += cell.vy;
        if (Math.abs(cell.vx) + Math.abs(cell.vy) > 0.02 || Math.abs(cell.hx - cell.x) + Math.abs(cell.hy - cell.y) > 0.3) moving = true;
      }
      draw();
      raf = moving || pointer.active ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf && !reduced) raf = requestAnimationFrame(tick);
    };

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };
    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      toLocal(e);
      pointer.active = true;
      wake();
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = pointer.y = -9999;
      wake();
    };

    onScatterRef.current = () => {
      if (reduced) return;
      for (const cell of cells) {
        const a = Math.random() * Math.PI * 2;
        const f = (0.6 + Math.random()) * unit * 1.1;
        cell.vx += Math.cos(a) * f;
        cell.vy += Math.sin(a) * f;
      }
      wake();
    };

    layout();
    if (reduced) {
      for (const cell of cells) Object.assign(cell, { x: cell.hx, y: cell.hy, vx: 0, vy: 0 });
      draw();
    } else wake();

    const observer = new ResizeObserver(() => {
      layout();
      if (reduced) {
        for (const cell of cells) Object.assign(cell, { x: cell.hx, y: cell.hy });
        draw();
      } else wake();
    });
    observer.observe(canvas);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerup', e => e.pointerType !== 'mouse' && onLeave());
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      onScatterRef.current = null;
    };
  }, [dark, reduced, onScatterRef]);

  return (
    <>
      <span ref={inkRef} className="hidden text-foreground" aria-hidden="true" />
      <span ref={accentRef} className="hidden text-accent" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="The braille P mark, made of small squares that move away from the pointer and settle back"
        className="block h-full w-full touch-none"
      />
    </>
  );
}

export default function HeroToy() {
  const scatter = useRef<(() => void) | null>(null);
  const reduced = useReduced();
  const [scatters, setScatters] = useState(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative flex min-h-[100svh] flex-col">
        <Masthead />
        <div className="relative min-h-[300px] flex-1">
          <div className="absolute inset-0">
            <Toy onScatterRef={scatter} />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1136px] px-6 pb-10 sm:px-8 lg:px-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h1 className={`${styles.serif} ${styles.balance} max-w-[14ch] text-[2.9rem] leading-[0.95] tracking-[-0.025em] sm:text-[4.4rem] lg:text-[5.2rem]`}>
              {hero.headlineLead} <em>{hero.headlineTail}</em>
            </h1>
            {!reduced && (
              <button
                type="button"
                onClick={() => {
                  scatter.current?.();
                  setScatters(n => n + 1);
                }}
                className="min-h-11 shrink-0 self-start rounded-lg border border-border px-4 text-sm transition-colors hover:bg-muted sm:self-auto"
              >
                {scatters === 0 ? 'Scatter the mark' : 'Again'}
              </button>
            )}
          </div>
          <p className="mt-6 max-w-[38rem] text-base leading-relaxed text-muted-foreground">
            <CurrentWork />
          </p>
        </div>
      </section>

      {/* What the toy hands over to: the work, straight away. */}
      <section className="mx-auto w-full max-w-[1136px] border-t border-border px-6 pt-10 pb-24 sm:px-8 lg:px-14">
        <h2 className="mb-6 text-base font-semibold tracking-tight">Work</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {work.slice(0, 2).map(w => (
            <article key={w.slug} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="texture-bg relative aspect-video overflow-hidden border-b border-border">
                <ProjectVisual slug={w.slug} />
              </div>
              <div className="space-y-2 p-5">
                <h3 className={`${styles.serif} text-[1.75rem] leading-[1.02]`}>{w.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{w.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
