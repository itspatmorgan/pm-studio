import { useEffect, useRef } from 'react';
import { held, useDark, useReduced } from '../theme-hooks';
import styles from './weave.module.css';

// What comes between two parts of the page. It's the page's hairline, and in the middle it opens into a fine weave, as the lines on a
// banknote do, then closes into one line again. It opens as it's reached, drifts slowly, and swells toward the pointer. With less motion
// asked for, it's open and still.

const still = held();
const LINES = 14;
/** The page's hairline over its paper, solid, so lines that share a place are no darker than one. */
const color = { light: '#cdcbc6', dark: '#3e3a36' };

export function Weave({ turns = 3 }: { /** How many times it crosses itself. Each divider has its own, so no two are the same. */ turns?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = useDark(ref);
  const reduced = useReduced();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const quiet = still || reduced;
    let open = quiet ? 1 : 0, reached = quiet, near = 0, want = 0, at = 0.5, time = turns * 1.7, frame = 0, last = 0;
    const draw = (now = 0) => {
      const step = last ? Math.min(50, now - last) / 1000 : 0;
      last = now;
      time += step * 0.22;
      if (reached) open += (1 - open) * (1 - Math.exp(-step * 2.2));
      near += (want - near) * (1 - Math.exp(-step * 5));
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = canvas.offsetWidth, h = canvas.offsetHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color[dark ? 'dark' : 'light'];
      ctx.lineWidth = 1;
      const mid = Math.floor(h / 2) + 0.5, span = Math.min(w * 0.8, 880), from = (w - span) / 2;
      for (let i = 0; i < LINES; i++) {
        const phase = (i / LINES) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(from, mid);
        for (let x = 0; x <= span; x += 3) {
          const u = x / span, shape = Math.sin(Math.PI * u) ** 2;
          const pull = near * Math.exp(-(((u - at) * span) ** 2) / 9000);
          const size = shape * open * (h / 2 - 2) * (0.62 + 0.38 * pull);
          ctx.lineTo(from + x, mid + size * Math.sin(2 * Math.PI * turns * u + phase + time) * Math.cos(phase * 0.5 + time * 0.4));
        }
        ctx.lineTo(w, mid);
        ctx.stroke();
      }
      frame = quiet ? 0 : requestAnimationFrame(draw);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) draw();
    });
    const reach = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) reached = true; }, { rootMargin: '0px 0px -12% 0px' });
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect(), span = Math.min(box.width * 0.8, 880);
      at = (e.clientX - box.left - (box.width - span) / 2) / span;
      want = Math.abs(e.clientY - box.top - box.height / 2) < 90 ? 1 : 0;
    };
    const size = new ResizeObserver(() => quiet && draw());
    seen.observe(canvas); reach.observe(canvas); size.observe(canvas);
    if (!quiet) window.addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(frame); seen.disconnect(); reach.disconnect(); size.disconnect(); window.removeEventListener('pointermove', move); };
  }, [dark, reduced, turns]);
  return <canvas ref={ref} aria-hidden="true" className={styles.weave} />;
}
