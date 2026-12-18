import { useEffect, useRef, type MutableRefObject } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import bird from '../assets/unknown-arts/banner.webp';
import column from '../assets/unknown-arts/collage-column.webp';
import seated from '../assets/unknown-arts/collage-seated.webp';
import stairs from '../assets/unknown-arts/collage-stairs.webp';

// The braille P as one living thing that moves through the page. Its four pixels are each cut from a swatch of the
// Unknown Arts collage (ink, gold leaf, stone, rust), and each pixel is made of 25 smaller squares that drift, breathe,
// shy away from the pointer and spring home. Where it lives depends on where you are:
//   - [data-mark="hero"]: the mark, large, beside the headline.
//   - [data-mark="reel"]: the mark, small, beside the highlight reel's chapters, as its "now playing" sign.
//   - [data-mark="end"]: the mark, large again, at the end of the page.
// Between works, the reel asks it to `cover` the stage: the squares fly over and tile it with the collage itself, the next
// demo is swapped in underneath, and on `release` they fly back and reveal it. One canvas, fixed over the viewport, with
// no pointer events of its own. Reduced motion shows the mark at rest in each place and never covers.

export type MarkApi = { cover: (el: HTMLElement, collage?: number) => Promise<void>; release: () => void; scatter: () => void };

// The mark's four pixels on its 28-unit grid (Logo in the Website system): top left, top right, middle left, bottom left.
const PIXELS = [
  [8, 4.5],
  [15, 4.5],
  [8, 11.5],
  [8, 18.5],
] as const;
const BOUNDS = { x: 8, y: 4.5, w: 12, h: 19 };
const SUB = 5;
const COUNT = PIXELS.length * SUB * SUB;
// The Unknown Arts collages (each 1232 × 928). A cover tiles one of them over the reel, a different one each time.
const COLLAGES = [stairs, column, seated, bird];
// Square swatches for each pixel, [collage, x, y, size], on light and dark paper.
const SWATCH_LIGHT = [
  [1, 505, 90, 92], // the column's black slab
  [0, 180, 50, 210], // the stairs' gold leaf
  [1, 30, 730, 170], // the column's rock
  [3, 510, 662, 230], // rust paper
] as const;
const SWATCH_DARK = [
  [0, 420, 60, 180], // the stairs' cream wall, so the top pixel reads on dark paper
  [0, 180, 50, 210],
  [1, 30, 730, 170],
  [3, 510, 662, 230],
] as const;
const IMAGE = { w: 1232, h: 928 };

type Cell = {
  g: number; // which pixel
  img: number; // which collage it shows
  r: number;
  c: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  sx: number; // source square in the collage
  sy: number;
  ss: number;
  k: number; // spring, varied per cell so the squares stream rather than march
  swirl: number;
  phase: number;
};
type Target = { x: number; y: number; size: number; img: number; sx: number; sy: number; ss: number; gap: number };

export function MaterialMark({ apiRef }: { apiRef: MutableRefObject<MarkApi | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark();
  const reduced = useReduced();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const images = COLLAGES.map(src => {
      const image = new Image();
      image.src = src;
      return image;
    });
    let collage = 0;
    const swatches = dark ? SWATCH_DARK : SWATCH_LIGHT;

    let w = 0, h = 0, dpr = 1, raf = 0, t0 = performance.now();
    let covering: HTMLElement | null = null;
    let settledAt = 0;
    let waiters: (() => void)[] = [];
    const pointer = { x: -9999, y: -9999 };
    let hop = { group: -1, start: 0 };
    let lastHop = performance.now();

    const cells: Cell[] = [];
    for (let g = 0; g < PIXELS.length; g++)
      for (let r = 0; r < SUB; r++)
        for (let c = 0; c < SUB; c++)
          cells.push({ g, img: 0, r, c, x: NaN, y: NaN, vx: 0, vy: 0, size: 0, sx: 0, sy: 0, ss: 1, k: 0.035 + Math.random() * 0.04, swirl: (Math.random() - 0.5) * 0.9, phase: Math.random() * Math.PI * 2 });

    const anchor = (name: string) => document.querySelector<HTMLElement>(`[data-mark="${name}"]`);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** The mark laid out inside a rect, filling `fill` of it. */
    const markIn = (rect: DOMRect, fill: number, time: number, alive: boolean): Target[] => {
      const unit = Math.min((rect.height * fill) / BOUNDS.h, (rect.width * fill) / BOUNDS.w);
      const ox = rect.left + rect.width / 2 - (BOUNDS.x + BOUNDS.w / 2) * unit;
      const oy = rect.top + rect.height / 2 - (BOUNDS.y + BOUNDS.h / 2) * unit;
      const step = 5 / SUB;
      // Every few seconds one pixel lifts and settles, as the site's logo cycles: a small sign of life, never a show.
      const hopT = hop.group >= 0 ? (time - hop.start) / 900 : 1;
      const lift = hopT < 1 ? Math.sin(hopT * Math.PI) * unit * 0.9 : 0;
      return cells.map(cell => {
        const [px, py] = PIXELS[cell.g];
        const [img, sx, sy, ss] = swatches[cell.g];
        const breathe = alive ? Math.sin(time / 1500 + cell.phase) * unit * 0.07 : 0;
        const ripple = alive && cell.g === hop.group ? lift * (0.75 + 0.25 * Math.sin(cell.c + cell.r)) : 0;
        return {
          x: ox + (px + cell.c * step + step / 2) * unit + breathe,
          y: oy + (py + cell.r * step + step / 2) * unit + Math.cos(time / 1700 + cell.phase) * (alive ? unit * 0.07 : 0) - ripple,
          size: step * unit,
          img,
          sx: sx + (cell.c * ss) / SUB,
          sy: sy + (cell.r * ss) / SUB,
          ss: ss / SUB,
          gap: 0.84,
        };
      });
    };

    /** The collage itself, tiled over a rect in as many squares as there are cells, cropped to cover it. */
    const tileOver = (rect: DOMRect): Target[] => {
      let s = Math.sqrt((rect.width * rect.height) / COUNT);
      let cols = 0, rows = 0;
      for (let i = 0; i < 40; i++) {
        cols = Math.ceil(rect.width / s);
        rows = Math.ceil(rect.height / s);
        if (cols * rows <= COUNT) break;
        s *= 1.03;
      }
      const scale = Math.max(rect.width / IMAGE.w, rect.height / IMAGE.h);
      const offX = (IMAGE.w * scale - rect.width) / 2;
      const offY = (IMAGE.h * scale - rect.height) / 2;
      const spanX = rect.width / cols, spanY = rect.height / rows;
      return cells.map((_, i) => {
        // Spare cells double up on the middle tiles, hidden under their neighbours.
        const slot = i < cols * rows ? i : Math.floor(cols * rows / 2) + (i % cols);
        const col = slot % cols, row = Math.floor(slot / cols);
        const cx = rect.left + (col + 0.5) * spanX;
        const cy = rect.top + (row + 0.5) * spanY;
        const size = Math.max(spanX, spanY);
        return { x: cx, y: cy, size, img: collage, sx: (cx - rect.left - size / 2 + offX) / scale, sy: (cy - rect.top - size / 2 + offY) / scale, ss: size / scale, gap: 1.02 };
      });
    };

    const targets = (time: number): { list: Target[]; alive: boolean; hero: DOMRect | null } => {
      if (covering) return { list: tileOver(covering.getBoundingClientRect()), alive: false, hero: null };
      const hero = anchor('hero')?.getBoundingClientRect() ?? null;
      const end = anchor('end')?.getBoundingClientRect() ?? null;
      const reel = anchor('reel')?.getBoundingClientRect() ?? null;
      if (end && end.top < h * 0.82) return { list: markIn(end, 0.9, time, !reduced), alive: !reduced, hero: null };
      if (hero && (hero.bottom > h * 0.38 || !reel)) return { list: markIn(hero, 0.86, time, !reduced), alive: !reduced, hero };
      if (reel) return { list: markIn(reel, 1, time, false), alive: false, hero: null };
      return { list: [], alive: false, hero: null };
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const cell of cells) {
        const img = images[cell.img];
        if (Number.isNaN(cell.x) || cell.size < 0.5 || !img.complete || !img.naturalWidth) continue;
        const s = cell.size;
        ctx.drawImage(img, cell.sx, cell.sy, cell.ss, cell.ss, cell.x - s / 2, cell.y - s / 2, s, s);
      }
    };

    const tick = (time: number) => {
      raf = 0;
      if (time - lastHop > 5200) {
        hop = { group: Math.floor(Math.random() * PIXELS.length), start: time };
        lastHop = time;
      }
      const { list, alive, hero } = targets(time - t0);
      if (!list.length) return;
      let moving = false;
      const pointerIn = hero && pointer.x > hero.left - 80 && pointer.x < hero.right + 80 && pointer.y > hero.top - 80 && pointer.y < hero.bottom + 80;
      const reach = hero ? Math.min(hero.width, hero.height) * 0.22 : 0;
      cells.forEach((cell, i) => {
        const tg = list[i];
        if (reduced) {
          Object.assign(cell, { x: tg.x, y: tg.y, size: tg.size * tg.gap, img: tg.img, sx: tg.sx, sy: tg.sy, ss: tg.ss, vx: 0, vy: 0 });
          return;
        }
        // The first frame: start a little loosened, so the mark gathers itself once, faintly, as the page opens.
        if (Number.isNaN(cell.x))
          Object.assign(cell, { x: tg.x + (Math.random() - 0.5) * tg.size * 6, y: tg.y + (Math.random() - 0.5) * tg.size * 6, size: tg.size * tg.gap, img: tg.img, sx: tg.sx, sy: tg.sy, ss: tg.ss });
        const dx = tg.x - cell.x, dy = tg.y - cell.y;
        if (pointerIn) {
          const px = cell.x - pointer.x, py = cell.y - pointer.y;
          const d = Math.hypot(px, py);
          if (d < reach && d > 0.01) {
            const push = (1 - d / reach) * 3.2;
            cell.vx += (px / d) * push;
            cell.vy += (py / d) * push;
          }
        }
        // Spring home, with a little sideways pull so long journeys curve instead of running straight.
        cell.vx += dx * cell.k + -dy * cell.k * cell.swirl * 0.35;
        cell.vy += dy * cell.k + dx * cell.k * cell.swirl * 0.35;
        cell.vx *= 0.8;
        cell.vy *= 0.8;
        cell.x += cell.vx;
        cell.y += cell.vy;
        // A square changes picture as it sets off, like a card turned over, then eases to its new crop.
        if (cell.img !== tg.img) Object.assign(cell, { img: tg.img, sx: tg.sx, sy: tg.sy, ss: tg.ss });
        const e = 0.14 + cell.k;
        cell.size += (tg.size * tg.gap - cell.size) * e;
        cell.sx += (tg.sx - cell.sx) * e;
        cell.sy += (tg.sy - cell.sy) * e;
        cell.ss += (tg.ss - cell.ss) * e;
        if (Math.abs(cell.vx) + Math.abs(cell.vy) > 0.05 || Math.abs(dx) + Math.abs(dy) > 0.6 || Math.abs(tg.size * tg.gap - cell.size) > 0.3) moving = true;
      });
      draw();
      if (!moving && !settledAt) {
        settledAt = time;
        waiters.forEach(done => done());
        waiters = [];
      }
      if (moving) settledAt = 0;
      if (!reduced && !document.hidden && (moving || alive || pointerIn)) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    apiRef.current = {
      cover: (el, n = 0) =>
        new Promise<void>(resolve => {
          if (reduced) return resolve();
          covering = el;
          collage = n % COLLAGES.length;
          settledAt = 0;
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          // Squares that are close enough count: a demo swap needn't wait for the last one to land.
          waiters.push(finish);
          window.setTimeout(finish, 720);
          wake();
        }),
      release: () => {
        covering = null;
        settledAt = 0;
        wake();
      },
      scatter: () => {
        if (reduced) return;
        for (const cell of cells) {
          const a = Math.random() * Math.PI * 2;
          const f = 18 + Math.random() * 34;
          cell.vx += Math.cos(a) * f;
          cell.vy += Math.sin(a) * f;
        }
        wake();
      },
    };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      wake();
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
      wake();
    };
    const onResize = () => {
      resize();
      wake();
    };
    resize();
    for (const image of images) image.onload = wake;
    wake();
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', wake, { passive: true, capture: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(raf);
      apiRef.current = null;
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', wake, { capture: true });
      document.removeEventListener('visibilitychange', wake);
    };
  }, [dark, reduced, apiRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
