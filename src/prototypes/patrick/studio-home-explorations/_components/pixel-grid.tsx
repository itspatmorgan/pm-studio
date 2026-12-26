import { useEffect, useRef, type RefObject } from 'react';
import type { Whose } from './parts';
import styles from './home.module.css';

// The dot grid as pixels at rest. They grow under the pointer and settle behind it, and a press sends a ring out through them.
// The marks stand on it, each of their pixels on a dot. The paper is clear around the words.
//
// Patrick's mark is four pixels, and Design Studio's is three and a cursor, so one turns into the other with nothing added:
// one pixel moves and one becomes the cursor.

type Pt = readonly [number, number];
type Part = { at: Pt; shape: readonly Pt[] };
/** A pixel, and the cursor by the same four corners, in the marks' units: a pixel is 5 wide, and 7 from the next. */
const PIXEL: readonly Pt[] = [[2.5, -2.5], [-2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]];
const CURSOR: readonly Pt[] = [[3, -3], [-4, -1], [-0.5, 0.5], [1, 4]];
/** From the middle of the mark, in places. */
const MARKS: Record<Whose, readonly Part[]> = {
  patrick: [
    { at: [-0.5, -1], shape: PIXEL },
    { at: [0.5, -1], shape: PIXEL },
    { at: [-0.5, 0], shape: PIXEL },
    { at: [-0.5, 1], shape: PIXEL },
  ],
  studio: [
    { at: [-0.5, -0.5], shape: PIXEL },
    { at: [0.5, -0.5], shape: PIXEL },
    { at: [-0.5, 0.5], shape: CURSOR },
    { at: [0.5, 0.5], shape: PIXEL },
  ],
};

export type Standing = {
  whose: Whose;
  /** What it stands in the middle of. */
  spot: RefObject<HTMLElement | null>;
  /** From one of its pixels to the next, in dots. */
  pitch: number;
};
/** How much of a mark drawn in dots covers a place, from 0 to 1, a little soft at its edges so the cursor's slants read. */
function covers(mark: readonly Part[], x: number, y: number) {
  let most = 0;
  for (const { at, shape } of mark) {
    let inside = false;
    let edge = Infinity;
    for (let i = 0, j = 3; i < 4; j = i++) {
      const [ax, ay] = [shape[i]![0] + at[0] * 7, shape[i]![1] + at[1] * 7];
      const [bx, by] = [shape[j]![0] + at[0] * 7, shape[j]![1] + at[1] * 7];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      edge = Math.min(edge, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
    }
    most = Math.max(most, Math.max(0, Math.min(1, (shape === CURSOR ? 0.85 : 0.5) + (inside ? edge : -edge))));
  }
  return most;
}
type Moving = { x: number; y: number; vx: number; vy: number; turn: number; grown: number };

const RING = { speed: 620, wide: 34, lasts: 1.1 };
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function PixelGrid({ marks, clear, step = 16, answer, dotted = false }: { marks: readonly Standing[]; /** The words. */ clear: RefObject<HTMLElement | null>; step?: number; /** Whose mark sends a ring out, as its name is pointed at. */ answer?: Whose | null; /** The marks are the grid's own dots, grown, and fill in as they're answered. It takes a pitch of 7, so a dot is one of the marks' units. */ dotted?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef({ marks, step, answer });
  const engine = useRef({ wake: () => {}, ring: (_whose: Whose) => {} });

  useEffect(() => {
    now.current = { marks, step, answer };
    engine.current.wake();
  });
  useEffect(() => {
    if (answer) engine.current.ring(answer);
  }, [answer]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const still = reducedMotion();
    const pointer = { x: 0, y: 0, on: 0, over: false };
    let lit = new Float32Array(0);
    let rings: { x: number; y: number; age: number }[] = [];
    const moving: Moving[][] = [];
    const filled: number[] = [];
    let raf = 0;
    let then = 0;
    /** The middle of a mark, where its pixels' middles are all on dots. */
    const middle = ({ spot, whose, pitch }: Standing, own: DOMRect, dot: number) => {
      const box = spot.current!.getBoundingClientRect();
      const snap = (v: number, from: number) => from + Math.round((v - from) / dot) * dot;
      const half = (places: number) => (((places * pitch) % 1) + 1) % 1 * dot;
      const [ax, ay] = MARKS[whose][0]!.at;
      return [snap(box.left + box.width / 2 - own.left, own.width / 2 + half(ax)), snap(box.top + box.height / 2 - own.top, dot / 2 + half(ay))] as const;
    };

    const draw = (time: number) => {
      raf = 0;
      const dt = Math.min(32, then ? time - then : 16) / 1000;
      then = time;
      const { marks, step: dot } = now.current;
      const own = el.getBoundingClientRect();
      const [w, h] = [own.width, own.height];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = getComputedStyle(el).color;
      let busy = 0;
      const toward = (k: number) => (still ? 1 : 1 - Math.exp(-dt * k));
      const on = ((pointer.over ? 1 : 0) - pointer.on) * toward(9);
      pointer.on += on;
      busy = Math.max(busy, Math.abs(on));
      for (const ring of rings) ring.age += dt;
      rings = rings.filter(ring => ring.age < RING.lasts);
      if (rings.length) busy = 1;

      const set = marks.flatMap((mark, m) => {
        if (!dotted || !mark.spot.current) return [];
        const fill = ((now.current.answer === mark.whose ? 1 : 0) - (filled[m] ?? 0)) * toward(9);
        filled[m] = (filled[m] ?? 0) + fill;
        busy = Math.max(busy, Math.abs(fill));
        const [cx, cy] = middle(mark, own, dot);
        return [{ cx, cy, parts: MARKS[mark.whose], fill: filled[m]! }];
      });
      const words = clear.current?.getBoundingClientRect();
      const across = Math.ceil(w / 2 / dot);
      const cols = across * 2 + 1;
      const rows = Math.ceil(h / dot);
      if (lit.length !== cols * rows) lit = new Float32Array(cols * rows);
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < cols; col++) {
          const [x, y] = [w / 2 + (col - across) * dot, dot / 2 + row * dot];
          // Clear around the words, and away before what's under it.
          let shown = Math.min(1, (h - y) / 90);
          if (words) {
            const [dx, dy] = [Math.max(words.left - own.left - x, 0, x - (words.right - own.left)), Math.max(words.top - own.top - y, 0, y - (words.bottom - own.top))];
            shown *= Math.max(0, Math.min(1, (Math.hypot(dx, dy) - 12) / 110));
          }
          let want = pointer.on * Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / (dot * 3.4) ** 2);
          for (const ring of rings) {
            const off = Math.hypot(x - ring.x, y - ring.y) - ring.age * RING.speed;
            want = Math.max(want, 0.5 * (1 - ring.age / RING.lasts) * Math.exp(-((off / RING.wide) ** 2)));
          }
          // Up at once, and down slowly, so it's seen where the pointer has been.
          const i = row * cols + col;
          const go = (want - lit[i]!) * toward(want > lit[i]! ? 22 : 3.2);
          lit[i]! += go;
          busy = Math.max(busy, Math.abs(go));
          let mark = 0;
          for (const { cx, cy, parts, fill } of set) if (Math.abs(x - cx) < dot * 9 && Math.abs(y - cy) < dot * 13) mark = Math.max(mark, covers(parts, (x - cx) / dot, (y - cy) / dot) * (1 - fill));
          if (shown < 0.02 && !mark) continue;
          const s = 1.5 + Math.min(1, lit[i]! + mark * (0.75 + lit[i]! * 0.4)) * dot * 0.5;
          ctx.globalAlpha = Math.max((0.42 + lit[i]! * 0.25) * shown, mark * 0.92);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }

      for (const { cx, cy, parts, fill } of set) {
        if (fill < 0.01) continue;
        ctx.globalAlpha = fill;
        for (const { at, shape } of parts) {
          ctx.beginPath();
          const [px, py] = [cx + at[0] * 7 * dot, cy + at[1] * 7 * dot];
          if (shape === PIXEL) ctx.roundRect(px - 2.5 * dot, py - 2.5 * dot, 5 * dot, 5 * dot, 0.6 * dot);
          else for (const [sx, sy] of shape) ctx.lineTo(px + sx * dot, py + sy * dot);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      (dotted ? [] : marks).forEach((mark, m) => {
        if (!mark.spot.current) return;
        const [cx, cy] = middle(mark, own, dot);
        const pitch = mark.pitch * dot;
        const parts = (moving[m] ??= MARKS[mark.whose].map((p, i) => ({ x: p.at[0], y: p.at[1], vx: 0, vy: 0, turn: p.shape === CURSOR ? 1 : 0, grown: still ? 1 : -0.25 * i })));
        parts.forEach((p, i) => {
          const to = MARKS[mark.whose][i]!;
          const cursor = to.shape === CURSOR ? 1 : 0;
          // Its pixels give way to the pointer, and its cursor goes a little toward it.
          const [dx, dy] = [pointer.x - (cx + to.at[0] * pitch), pointer.y - (cy + to.at[1] * pitch)];
          const far = Math.hypot(dx, dy) || 1;
          const near = still ? 0 : pointer.on * Math.exp(-((far / (pitch * 1.6)) ** 2)) * (cursor ? 0.12 : -0.12) * Math.min(1, far / 12);
          const [tx, ty] = [to.at[0] + (dx / far) * near, to.at[1] + (dy / far) * near];
          if (still) Object.assign(p, { x: tx, y: ty });
          else
            for (let half = 0; half < 2; half++) {
              p.vx += ((tx - p.x) * 150 - p.vx * 22) * (dt / 2);
              p.vy += ((ty - p.y) * 150 - p.vy * 22) * (dt / 2);
              p.x += p.vx * (dt / 2);
              p.y += p.vy * (dt / 2);
            }
          const turn = (cursor - p.turn) * toward(11);
          const grow = (1 - p.grown) * toward(7);
          p.turn += turn;
          p.grown += grow;
          busy = Math.max(busy, Math.abs(turn), Math.abs(grow), Math.abs(tx - p.x) + Math.abs(ty - p.y) + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.1);
          const u = (pitch / 7) * Math.max(0, p.grown);
          const [x, y] = [cx + p.x * pitch, cy + p.y * pitch];
          const corner = PIXEL.map(([px, py], c) => [x + (px + (CURSOR[c]![0] - px) * p.turn) * u, y + (py + (CURSOR[c]![1] - py) * p.turn) * u] as const);
          // Its corners are eased as the logo's are, and sharp on the cursor.
          const round = 0.6 * u * (1 - p.turn);
          ctx.beginPath();
          const [last, first] = [corner[3]!, corner[0]!];
          ctx.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
          corner.forEach((c, k) => {
            const next = corner[(k + 1) % 4]!;
            ctx.arcTo(c[0], c[1], (c[0] + next[0]) / 2, (c[1] + next[1]) / 2, Math.max(0, round));
          });
          ctx.closePath();
          ctx.fill();
        });
      });
      if (busy > 0.002) raf = requestAnimationFrame(draw);
      else then = 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const ringAt = (x: number, y: number) => {
      if (still) return;
      rings.push({ x, y, age: 0 });
      wake();
    };
    engine.current = {
      wake,
      ring: whose => {
        const { marks, step: dot } = now.current;
        const mark = marks.find(m => m.whose === whose && m.spot.current);
        if (mark) ringAt(...middle(mark, el.getBoundingClientRect(), dot));
      },
    };
    const place = (e: PointerEvent) => {
      const own = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - own.left, y: e.clientY - own.top });
      return pointer.y > 0 && pointer.y < own.height;
    };
    const move = (e: PointerEvent) => {
      if (still || e.pointerType !== 'mouse') return;
      pointer.over = place(e);
      wake();
    };
    const press = (e: PointerEvent) => {
      if (place(e) && !(e.target as Element).closest('a, label')) ringAt(pointer.x, pointer.y);
    };
    const leave = () => {
      pointer.over = false;
      wake();
    };
    const size = new ResizeObserver(wake);
    size.observe(el);
    // The color comes from the page, so the theme changing redraws it.
    const theme = new MutationObserver(wake);
    theme.observe(document.documentElement, { attributes: true });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', press);
    document.documentElement.addEventListener('pointerleave', leave);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [clear, dotted]);

  return <canvas ref={canvas} aria-hidden='true' className={styles.field} />;
}

/** Room for a mark, as wide as two of its places and as tall as three. */
export const roomFor = (pitch: number, step: number) => ({ width: pitch * step * 2, height: pitch * step * 3 });
