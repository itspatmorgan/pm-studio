import { useEffect, useRef } from 'react';
import { COLS, ROWS, set, type Place } from './braille';
import styles from './home.module.css';

// The dot grid as braille. The words are raised from it as pixels, and when they change each pixel goes to the nearest place
// in the new ones, so nothing is redrawn: the same pixels say something else. The grid rises a little under the pointer.

type Pixel = { x: number; y: number; vx: number; vy: number; size: number; to: Place; keep: boolean };
const PIXEL = 5 / 7;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function BrailleField({ words, block, pitch }: { words: string; /** Where the words stand: their top left corner is this element's. */ block: React.RefObject<HTMLElement | null>; pitch: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pixels = useRef<Pixel[]>([]);
  const cursor = useRef({ x: 0, y: 0, vx: 0, vy: 0, to: { col: 0, row: 0 } as Place, placed: false });
  const wake = useRef(() => {});

  useEffect(() => {
    const next = set(words);
    const first = !cursor.current.placed;
    const free = new Set(pixels.current);
    const taken: Pixel[] = [];
    const open: Place[] = [];
    // The nearest pairs first, so most of them barely move.
    const pairs = next.pixels.flatMap((to, i) => [...free].map(p => ({ i, p, d: (p.x - to.col) ** 2 + (p.y - to.row) ** 2 }))).sort((a, b) => a.d - b.d);
    const placed = new Set<number>();
    for (const { i, p } of pairs) {
      if (placed.has(i) || !free.has(p)) continue;
      placed.add(i);
      free.delete(p);
      taken.push(Object.assign(p, { to: next.pixels[i]!, keep: true }));
    }
    next.pixels.forEach((to, i) => !placed.has(i) && open.push(to));
    // One that's needed grows where it belongs; one that isn't shrinks back into the grid.
    for (const to of open) taken.push({ x: to.col, y: to.row, vx: 0, vy: 0, size: first ? -0.05 * (to.col + to.row) : 0, to, keep: true });
    for (const p of free) taken.push(Object.assign(p, { keep: false }));
    pixels.current = taken;
    cursor.current.to = next.cursor;
    if (first) Object.assign(cursor.current, { x: COLS + 3, y: ROWS - 1, placed: true });
    wake.current();
  }, [words]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const still = reducedMotion();
    const pointer = { x: 0, y: 0, on: 0, over: false };
    let raf = 0;
    let then = 0;

    const draw = (now: number) => {
      raf = 0;
      const dt = Math.min(32, then ? now - then : 16) / 1000;
      then = now;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const at = block.current;
      if (!at) return;
      const [box, own] = [at.getBoundingClientRect(), el.getBoundingClientRect()];
      const [left, top] = [box.left - own.left + pitch / 2, box.top - own.top + pitch / 2];
      const ink = getComputedStyle(el).color;
      let busy = 0;
      const lift = ((pointer.over ? 1 : 0) - pointer.on) * (still ? 1 : 1 - Math.exp(-dt * 10));
      pointer.on += lift;
      busy = Math.max(busy, Math.abs(lift));
      const near = (x: number, y: number) => pointer.on * Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / (pitch * 2.2) ** 2);

      // The grid, two dots to a place. It fades toward the words on the left, and out at the foot.
      const step = pitch / 2;
      const edge = left - pitch * 1.5;
      // On a phone the words are under it, so it ends before they begin.
      const end = w <= 860 ? top + (ROWS + 1.5) * pitch : h;
      ctx.fillStyle = ink;
      for (let y = ((top % step) + step) % step; y < h; y += step)
        for (let x = ((left % step) + step) % step; x < w; x += step) {
          const side = Math.max(0, Math.min(1, (x - edge + pitch * 5) / (pitch * 6)));
          const foot = Math.max(0, Math.min(1, (end - y) / (pitch * 3)));
          const rise = near(x, y);
          const shown = side * foot;
          if (shown < 0.02) continue;
          ctx.globalAlpha = (0.34 + rise * 0.5) * shown;
          const s = 1.5 + rise * 3;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }

      ctx.globalAlpha = 1;
      const spring = (p: { x: number; y: number; vx: number; vy: number }, to: Place) => {
        if (still) return void Object.assign(p, { x: to.col, y: to.row, vx: 0, vy: 0 });
        // Two half steps, which keeps a stiff spring steady on a slow frame.
        for (let i = 0; i < 2; i++) {
          p.vx += ((to.col - p.x) * 190 - p.vx * 25) * (dt / 2);
          p.vy += ((to.row - p.y) * 190 - p.vy * 25) * (dt / 2);
          p.x += p.vx * (dt / 2);
          p.y += p.vy * (dt / 2);
        }
        busy = Math.max(busy, Math.abs(to.col - p.x) + Math.abs(to.row - p.y) + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.1);
      };
      // Away from the pointer, the nearest the furthest.
      const pushed = (col: number, row: number) => {
        const [x, y] = [left + col * pitch, top + row * pitch];
        const [dx, dy] = [x - pointer.x, y - pointer.y];
        const far = Math.hypot(dx, dy) || 1;
        const push = near(x, y) * pitch * 0.22;
        return [x + (dx / far) * push, y + (dy / far) * push] as const;
      };
      pixels.current = pixels.current.filter(p => p.keep || p.size > 0.01);
      for (const p of pixels.current) {
        spring(p, p.to);
        const grow = ((p.keep ? 1 : 0) - p.size) * (still ? 1 : 1 - Math.exp(-dt * 11));
        p.size += grow;
        busy = Math.max(busy, Math.abs(grow));
        const s = pitch * PIXEL * Math.max(0, p.size);
        const [x, y] = pushed(p.x, p.y);
        ctx.beginPath();
        ctx.roundRect(x - s / 2, y - s / 2, s, s, s * 0.12);
        ctx.fill();
      }
      // The cursor from Design Studio's mark, in the mark's units: its tip is up and to the right.
      const c = cursor.current;
      spring(c, c.to);
      const [cx, cy] = pushed(c.x, c.y);
      const u = pitch / 7;
      ctx.beginPath();
      for (const [px, py] of [[3, -3], [-4, -1], [-0.5, 0.5], [1, 4]] as const) ctx.lineTo(cx + px * u, cy + py * u);
      ctx.closePath();
      ctx.fill();
      if (busy > 0.002) raf = requestAnimationFrame(draw);
      else then = 0;
    };
    const go = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    wake.current = go;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || still) return;
      const own = el.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - own.left, y: e.clientY - own.top });
      pointer.over = pointer.y < own.height && pointer.y > 0;
      go();
    };
    const leave = () => {
      pointer.over = false;
      go();
    };
    const size = new ResizeObserver(go);
    size.observe(el);
    // The color comes from the page, so the theme changing redraws it.
    const theme = new MutationObserver(go);
    theme.observe(document.documentElement, { attributes: true });
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('pointerleave', leave);
    go();
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [block, pitch]);

  return <canvas ref={canvas} aria-hidden='true' className={styles.field} />;
}
