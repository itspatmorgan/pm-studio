import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { clamp, sheet, smooth, toward, useStage, type Scene } from '@/systems/paper/components/ovid/stage';
import { wide } from '@/systems/paper/components/section';
import { useReduced } from '@/systems/paper/components/theme-hooks';
import { caption, heading } from '@/systems/paper/components/type';
import styles from './myth.module.css';

// The About page's moments of beauty, which carry the myth without drawing it. Under the title, a feather so close that only its vane
// is left: the barbs off one shaft, stirring as if breathed on, parting round a hand. And the line, set large, its English arriving as
// it's read. They're still where motion is reduced or the page is embedded.

const embedded = () => typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed';

/** Whether it has come on screen; it stays true once it has. */
function useSeen(ref: RefObject<Element | null>, at = 0.5) {
  const reduced = useReduced();
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced || embedded()) return setSeen(true);
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), watch.disconnect()), { threshold: at });
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, at, reduced]);
  return seen;
}

/* --- The vane: a feather's barbs, close up. ------------------------------------------------------------------------- */

/** Where a cubic is, and which way it's going, at t. */
const cubic = (p: number[][], t: number) => {
  const u = 1 - t;
  const at = [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
  const go = [0, 1].map(k => 3 * u * u * (p[1][k] - p[0][k]) + 6 * u * t * (p[2][k] - p[1][k]) + 3 * t * t * (p[3][k] - p[2][k]));
  const n = Math.hypot(go[0], go[1]) || 1;
  return { x: at[0], y: at[1], tx: go[0] / n, ty: go[1] / n };
};

const vane: Scene = ({ colors, phone }) => {
  // Where a feather's vane has split, as worn ones do: the barbs there part a little further.
  const splits = [0.21, 0.47, 0.71, 0.88];
  let parted = new Float32Array(0);
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const [top, bottom] = [h * 0.05, h * 0.95];
    const tall = bottom - top;
    const shaft = [
      [-0.04 * w, top + tall * 0.97],
      [0.36 * w, top + tall * 0.95],
      [0.7 * w, top + tall * 0.42],
      [1.04 * w, top + tall * 0.06],
    ];
    const gap = phone ? 4 : 4.5;
    const n = Math.round((w * 1.25) / gap);
    if (parted.length !== n * 2) parted = new Float32Array(n * 2);
    const reach = [tall * (phone ? 0.55 : 0.62), tall * 0.3];
    for (let side = 0; side < 2; side++) {
      const s = side ? 1 : -1;
      for (let i = 0; i < n; i++) {
        const u = i / n;
        const { x, y, tx, ty } = cubic(shaft, u);
        // Each barb grows in turn, from the quill to the tip.
        const grown = smooth(clamp(open * 1.7 - u * 0.7));
        if (grown <= 0) continue;
        // Breathed on: a slow wave runs along the vane, and a quicker one across it.
        const sway = still ? 0 : 0.045 * Math.sin(t * 0.55 - u * 7) + 0.02 * Math.sin(t * 1.3 + u * 23 + side);
        const split = splits.reduce((a, at) => a + Math.exp(-(((u - at) * 70) ** 2)), 0) * 0.14;
        // Away from the hand, eased so it settles back.
        const len = reach[side] * (0.9 + 0.1 * Math.sin(u * 37 + side * 2)) * Math.sin(Math.min(1, (u + 0.05) * 1.15) * Math.PI * 0.5 + 0.35) * grown;
        let push = 0;
        if (pointer.on) {
          const [mx, my] = [x + (tx * 0.4 - s * ty) * len * 0.5, y + (ty * 0.4 + s * tx) * len * 0.5];
          const d = Math.hypot(pointer.x - mx, pointer.y - my);
          const side = (pointer.x - x) * tx + (pointer.y - y) * ty > (mx - x) * tx + (my - y) * ty ? -1 : 1;
          push = side * 0.5 * Math.exp(-((d / 70) ** 2));
        }
        const k = side * n + i;
        parted[k] += (push - parted[k]) * (still ? 1 : toward(dt, 0.25));
        // Toward the tip at a barb's angle, on one side of the shaft or the other.
        const a = (0.98 + split + sway + parted[k]) * s;
        const [dx, dy] = [tx * Math.cos(a) - ty * Math.sin(a), tx * Math.sin(a) + ty * Math.cos(a)];
        const [ex, ey] = [x + dx * len, y + dy * len];
        const [cx, cy] = [x + dx * len * 0.55, y + dy * len * 0.55];
        const [fx, fy] = [ex + tx * len * 0.32, ey + ty * len * 0.32];
        // Light along one stretch of it, in sand.
        const lit = Math.exp(-(((u - 0.58) * 9) ** 2));
        // Each barb sweeps toward the tip as it goes out, as a feather's do.
        const barb = () => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(cx, cy, (ex + fx) / 2, (ey + fy) / 2);
          ctx.stroke();
        };
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = 0.38 * (1 - lit);
        ctx.strokeStyle = colors.ink;
        if (lit < 0.98) barb();
        if (lit > 0.02) {
          ctx.globalAlpha = lit;
          ctx.strokeStyle = colors.stock;
          ctx.lineWidth = 1.2;
          barb();
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const { x, y } = cubic(shaft, (i / 80) * clamp(open * 1.4));
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  };
};

/** A feather's vane, close up, across the page under its title. */
export function Vane() {
  return (
    <div aria-hidden="true" className="relative mb-10 h-[200px] md:mb-16 md:h-[340px]">
      <canvas ref={useStage(vane, 3.2)} {...sheet} />
    </div>
  );
}

/* --- The line, set large, its English as it's read. ------------------------------------------------------------------- */

export function TheLine({ note }: { note: ReactNode }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const seen = useSeen(ref, 0.8);
  return (
    <blockquote ref={ref} className={`${wide} my-(--section) text-center`}>
      <p lang="la" className={`${heading} mx-auto max-w-[17em] italic`}>
        Et ignotas animum dimittit in artes, naturamque novat.
      </p>
      <p className={`${styles.english} ${seen ? styles.on : ''} mt-5 font-serif text-[1.25rem] leading-[1.4] text-muted-foreground md:text-[1.5rem]`}>He sets his mind to unknown arts, and alters nature.</p>
      <footer className={`${caption} mt-4 text-[14px] not-italic`}>Ovid, Metamorphoses VIII.188–189 · {note}</footer>
    </blockquote>
  );
}
