import { useEffect, useRef } from 'react';
import { inks } from '../ink';
import { held, useDark, useReduced } from '../theme-hooks';
import styles from './weave.module.css';

// The page's thread. Between two parts it's the hairline, which in the middle opens into a fine weave, as the lines on a banknote do, then
// closes into one line again (`Weave`). At the end it's let out across the whole page and settles into the footer's line (`Close`). Both
// open as they're reached, drift slowly, and answer the pointer. With less motion asked for, they're open and still.

const still = held();
type Moment = { w: number; h: number; time: number; /** From 0, closed, to 1. */ open: number; /** How near the pointer is, from 0 to 1. */ near: number; /** Where it is along the drawing, in pixels. */ at: number };

/** A canvas that draws while it's on screen, and is told how far open it is and where the pointer is. */
function useThread(draw: (ctx: CanvasRenderingContext2D, dark: boolean, m: Moment) => void, start: number) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = useDark(ref);
  const reduced = useReduced();
  const drawing = useRef(draw);
  drawing.current = draw;
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const quiet = still || reduced;
    let open = quiet ? 1 : 0, reached = quiet, near = 0, want = 0, at = 0, time = start, frame = 0, last = 0;
    const run = (now = 0) => {
      const step = last ? Math.min(50, now - last) / 1000 : 0;
      last = now;
      time += step * 0.22;
      if (reached) open += (1 - open) * (1 - Math.exp(-step * 2.2));
      near += (want - near) * (1 - Math.exp(-step * 5));
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.offsetWidth, h = canvas.offsetHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      drawing.current(ctx, dark, { w, h, time, open, near, at });
      frame = quiet ? 0 : requestAnimationFrame(run);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) run();
    });
    const reach = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) reached = true; }, { rootMargin: '0px 0px -12% 0px' });
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      at = e.clientX - box.left;
      want = e.clientY > box.top - 60 && e.clientY < box.bottom + 60 ? 1 : 0;
    };
    const size = new ResizeObserver(() => quiet && run());
    seen.observe(canvas); reach.observe(canvas); size.observe(canvas);
    if (!quiet) window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(frame); seen.disconnect(); reach.disconnect(); size.disconnect(); window.removeEventListener('pointermove', move); };
  }, [dark, reduced, start]);
  return ref;
}

const LINES = 14;
/** The page's hairline over its paper, solid, so lines that share a place are no darker than one. */
const hairline = { light: '#cdcbc6', dark: '#3e3a36' };

export function Weave({ turns = 3 }: { /** How many times it crosses itself. Give each divider its own. */ turns?: number }) {
  const ref = useThread((ctx, dark, { w, h, time, open, near, at }) => {
    ctx.strokeStyle = hairline[dark ? 'dark' : 'light'];
    const mid = Math.floor(h / 2) + 0.5, span = Math.min(w * 0.8, 880), from = (w - span) / 2;
    for (let i = 0; i < LINES; i++) {
      const phase = (i / LINES) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(from, mid);
      for (let x = 0; x <= span; x += 3) {
        const u = x / span, shape = Math.sin(Math.PI * u) ** 2;
        const pull = near * Math.exp(-((from + x - at) ** 2) / 9000);
        const size = shape * open * (h / 2 - 2) * (0.62 + 0.38 * pull);
        ctx.lineTo(from + x, mid + size * Math.sin(2 * Math.PI * turns * u + phase + time) * Math.cos(phase * 0.5 + time * 0.4));
      }
      ctx.lineTo(w, mid);
      ctx.stroke();
    }
  }, turns * 1.7);
  return <canvas ref={ref} aria-hidden="true" className={styles.weave} />;
}

const wave = (u: number, turns: number, phase: number) => Math.sin(2 * Math.PI * turns * u + phase);
/** Each ribbon is the threads between two curves. Where the curves cross, it folds over itself. */
const ribbons = [
  { lines: 44, a: (u: number, t: number) => 0.42 + 0.3 * wave(u, 0.9, 0.6 + t), b: (u: number, t: number) => 0.4 + 0.34 * wave(u, 1.5, 2.7 - t * 0.7) },
  { lines: 30, a: (u: number, t: number) => 0.3 + 0.24 * wave(u, 1.3, 4.1 - t * 0.8), b: (u: number, t: number) => 0.56 + 0.3 * wave(u, 0.8, 3.6 + t * 0.6) },
];

export function Close() {
  const ref = useThread((ctx, dark, { w, h, time, open, near, at }) => {
    // Clear at the edges, where the threads come together on the footer's line and would add up to a dark one.
    const ink = ctx.createLinearGradient(0, 0, w, 0), color = inks[dark ? 'dark' : 'light'].ink;
    const shade = (alpha: number) => color + Math.round(alpha * 255).toString(16).padStart(2, '0');
    for (const [stop, alpha] of [[0, 0], [0.12, 0.1], [0.4, 0.36], [0.62, 0.36], [0.88, 0.1], [1, 0]]) ink.addColorStop(stop, shade(alpha));
    ctx.strokeStyle = ink;
    const step = w > 800 ? 8 : 4;
    for (const { lines, a, b } of ribbons) {
      for (let i = 0; i < lines; i++) {
        const k = i / (lines - 1);
        ctx.beginPath();
        for (let x = 0; x <= w + step; x += step) {
          const u = Math.min(1, x / w), rise = Math.sin(Math.PI * u) ** 1.6;
          const pull = 1 + 0.16 * near * Math.exp(-((x - at) ** 2) / 26000);
          const y = h - rise * open * pull * h * (a(u, time) * (1 - k) + b(u, time) * k);
          if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
    }
  }, 1);
  return <canvas ref={ref} aria-hidden="true" className={styles.close} />;
}
