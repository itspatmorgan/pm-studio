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

/* --- The pipes: feathers laid in a row, the smallest first, as a shepherd's pipe climbs. ---------------------------------- */

/** Where a quadratic is, and which way it's going, at t. */
const quad = (a: number[], c: number[], b: number[], t: number) => {
  const u = 1 - t;
  const [x, y] = [0, 1].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]);
  const [gx, gy] = [0, 1].map(k => 2 * u * (c[k] - a[k]) + 2 * t * (b[k] - c[k]));
  const n = Math.hypot(gx, gy) || 1;
  return { x, y, tx: gx / n, ty: gy / n };
};

const pipes: Scene = ({ colors, phone }) => {
  let lean = new Float32Array(0);
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const count = phone ? 9 : 13;
    if (lean.length !== count) lean = new Float32Array(count);
    const span = Math.min(w * (phone ? 0.74 : 0.9), phone ? 300 : 640);
    const left = (w - span) / 2 - (phone ? span * 0.06 : 0);
    const step = span / count;
    const base = h * 0.97;
    const binds: { x: number; y: number }[] = [];
    // Drawn from the longest back to the smallest, so each smaller one lies over the one beside it, as in a wing.
    for (let i = count - 1; i >= 0; i--) {
      const at = i / (count - 1);
      const x = left + step * (i + 0.5);
      const grown = smooth(clamp(open * 1.8 - at * 0.8));
      if (grown <= 0) continue;
      const long = h * 0.94 * (0.32 + 0.68 * at ** 0.9) * (0.3 + 0.7 * grown);
      const near = pointer.on ? Math.tanh((pointer.x - x) / 120) * Math.exp(-(((pointer.x - x) / 260) ** 2)) : 0;
      lean[i] += (near - lean[i]) * (still ? 1 : toward(dt, 0.5));
      // Each tip curls a little, more on the longer ones, and they stir out of step.
      const bend = 0.05 + 0.06 * at + (still ? 0 : Math.sin(t * 0.55 + i * 1.9) * 0.02 + Math.sin(t * 1.05 + i * 0.7) * 0.008) + lean[i] * 0.08;
      const a = [x, base];
      const c = [x - long * 0.01, base - long * 0.6];
      const b = [x + bend * long, base - long];
      const reach = Math.min(step * 1.25, long * 0.2);
      const vane = Math.round((long * 0.84) / (phone ? 2.8 : 3));
      for (let j = 0; j < vane; j++) {
        const u = j / vane;
        const { x: px, y: py, tx, ty } = quad(a, c, b, 0.16 + u * 0.84);
        const shape = Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)) ** 0.6;
        for (const s of [-1, 1]) {
          // The leading side is narrow and the trailing side wide, as on a flight feather.
          const len = reach * shape * (s < 0 ? 0.42 : 1) * (0.94 + 0.06 * Math.sin(j * 1.3 + i * 2));
          const ang = (s < 0 ? 0.5 : 0.82) * s;
          const [dx, dy] = [tx * Math.cos(ang) - ty * Math.sin(ang), tx * Math.sin(ang) + ty * Math.cos(ang)];
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.quadraticCurveTo(px + dx * len * 0.6, py + dy * len * 0.6, px + dx * len + tx * len * 0.35, py + dy * len + ty * len * 0.35);
          ctx.globalAlpha = 0.3 * grown;
          ctx.strokeStyle = colors.ink;
          ctx.lineWidth = 0.65;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.9 * grown;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let k = 0; k <= 30; k++) {
        const p = quad(a, c, b, k / 30);
        if (k) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
      binds[i] = quad(a, c, b, 0.3);
    }
    // Then he binds them, with thread a little way up and wax at the base: a few turns round each quill, in sand.
    const bound = smooth(clamp(open * 1.6 - 0.65));
    if (bound > 0) {
      ctx.strokeStyle = colors.stock;
      for (let i = 0; i < count; i++) {
        const p = binds[i];
        if (!p || i / count > bound) continue;
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 1.3;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(p.x - 4, p.y + k * 2.6 + 1.2);
          ctx.lineTo(p.x + 4, p.y + k * 2.6 - 1.2);
          ctx.stroke();
        }
      }
      ctx.lineWidth = 1.2;
      for (let y = base - 10; y <= base + 4; y += 2.2) {
        ctx.globalAlpha = bound * (1 - Math.abs(y - base + 3) / 10);
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(left + span * bound, y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  };
};

/** The feathers in order, as Daedalus laid them, with Ovid's lines under them. */
export function Pipes() {
  return (
    <figure className="mt-(--item) mb-(--item)">
      <div aria-hidden="true" className="relative h-[280px] md:h-[400px]">
        <canvas ref={useStage(pipes, 4.2)} {...sheet} />
      </div>
      <figcaption className={`${wide} mt-6 text-center`}>
        <span className={`${caption} mx-auto block max-w-[30em]`}>He lays the feathers in a row, the smallest first, each a little longer than the last, as a shepherd’s pipe climbs reed by reed. Then he binds them, with thread at the middle and wax at the base.</span>
        <span className={`${caption} mt-2 block text-[14px] not-italic`}>Ovid, Metamorphoses VIII.189–193</span>
      </figcaption>
    </figure>
  );
}

/* --- The heat: the page warms around the paragraph about the sun, and cools again past it. ------------------------------- */

/** Set inside a paragraph: its light rises as the paragraph reaches the middle of the window. */
export function Heat() {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (embedded()) return;
    if (reduced) return void (el.style.opacity = '0.55');
    let [raf, heat] = [0, 0];
    const tick = () => {
      raf = 0;
      const box = el.parentElement?.getBoundingClientRect();
      if (!box) return;
      const d = (box.top + box.height / 2 - window.innerHeight * 0.5) / (window.innerHeight * 0.45);
      const want = Math.exp(-d * d * 1.6);
      heat += (want - heat) * 0.12;
      el.style.opacity = heat.toFixed(3);
      if (Math.abs(want - heat) > 0.002) raf = requestAnimationFrame(tick);
    };
    const wake = () => void (raf ||= requestAnimationFrame(tick));
    document.addEventListener('scroll', wake, { capture: true, passive: true });
    window.addEventListener('resize', wake);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('scroll', wake, { capture: true });
      window.removeEventListener('resize', wake);
    };
  }, [reduced]);
  return <span ref={ref} aria-hidden="true" className={`${styles.heat} mix-blend-multiply dark:mix-blend-screen dark:[--heat-strength:22%]`} />;
}

/* --- One barb, loose, drifting down to rest under the letter. ------------------------------------------------------------ */

const drift: Scene = ({ colors, phone }) => {
  let [puff, spin] = [0, 0];
  return ({ ctx, w, h, t, dt, open, pointer, still }) => {
    const fall = smooth(open);
    const long = Math.min(w * (phone ? 0.62 : 0.3), 320);
    // It swings as a feather falls, wider at first, and settles almost level.
    const swing = (1 - fall) ** 1.4;
    const phase = open * Math.PI * 5;
    let cx = w / 2 + Math.sin(phase) * long * 0.7 * swing;
    let cy = -60 + (h * 0.5 + 60) * fall;
    let rot = -0.06 + Math.cos(phase) * 0.55 * swing + (still ? 0 : Math.sin(t * 0.5) * 0.015);
    if (pointer.on && !still) {
      const d = Math.hypot(pointer.x - cx, pointer.y - cy);
      const near = Math.exp(-((d / 140) ** 2));
      puff += (near * Math.sign(cx - pointer.x || 1) - puff) * toward(dt, 0.6);
      spin += (near * 0.12 * Math.sign(pointer.y - cy || 1) - spin) * toward(dt, 0.6);
    } else {
      puff += (0 - puff) * (still ? 1 : toward(dt, 1.2));
      spin += (0 - spin) * (still ? 1 : toward(dt, 1.2));
    }
    cx += puff * 18;
    cy -= Math.abs(puff) * 6;
    rot += spin;
    const [ux, uy] = [Math.cos(rot), Math.sin(rot)];
    const at = (s: number) => {
      const bow = (s * s - 0.25) * long * 0.14;
      return [cx + ux * s * long - uy * bow, cy + uy * s * long + ux * bow];
    };
    const gap = 3;
    const m = Math.round(long / gap);
    for (let k = 0; k <= m; k++) {
      const s = k / m - 0.5;
      const [x, y] = at(s);
      const [nx, ny] = at(s + 0.01);
      const [tx, ty] = [(nx - x) / (long * 0.01), (ny - y) / (long * 0.01)];
      const len = 16 * (1 - Math.abs(2 * s) ** 2.5);
      const lit = Math.exp(-(((s + 0.05) * 4) ** 2));
      for (const side of [-1, 1]) {
        const a = 0.55 * side;
        const [dx, dy] = [tx * Math.cos(a) - ty * Math.sin(a), tx * Math.sin(a) + ty * Math.cos(a)];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx * len, y + dy * len);
        ctx.globalAlpha = 0.4 * (1 - lit) + 0.05;
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 0.7;
        ctx.stroke();
        if (lit > 0.05) {
          ctx.globalAlpha = lit * 0.9;
          ctx.strokeStyle = colors.stock;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let k = 0; k <= 40; k++) {
      const [x, y] = at(k / 40 - 0.5);
      if (k) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
};

/** One barb off the vane the page opened on, come loose, drifting down to rest. */
export function Fall() {
  return (
    <div aria-hidden="true" className="relative mb-(--item) h-[160px] md:h-[200px]">
      <canvas ref={useStage(drift, 6)} {...sheet} />
    </div>
  );
}
