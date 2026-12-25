import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import bird from '../assets/unknown-arts/banner.webp';
import column from '../assets/unknown-arts/collage-column.webp';
import stairs from '../assets/unknown-arts/collage-stairs.webp';
import styles from './wow.module.css';

// The braille P as a supporting character. Its four pixels are cut from the Unknown Arts collages (ink, gold leaf,
// rock, rust paper), each made of 25 smaller squares. It appears twice, briefly and quietly:
//   - IntroMark: as the page opens, the squares gather into the mark beside the headline, hold a moment, then fly up
//     and become the logo in the navigation. After that it stays out of the way.
//   - GatherMark: at the end, a small mark gathers itself once when it comes into view.
// Motion eases without overshoot (no springs, no jumping), and reduced motion shows only the logo.

const PIXELS = [
  [8, 4.5],
  [15, 4.5],
  [8, 11.5],
  [8, 18.5],
] as const;
const BOUNDS = { x: 8, y: 4.5, w: 12, h: 19 };
const SUB = 5;
const COLLAGES = [stairs, column, bird];
// [collage, x, y, size] squares of each collage (1232 × 928), on light and dark paper.
const SWATCH_LIGHT = [
  [1, 505, 90, 92],
  [0, 180, 50, 210],
  [1, 30, 730, 170],
  [2, 510, 662, 230],
] as const;
const SWATCH_DARK = [
  [0, 420, 60, 180],
  [0, 180, 50, 210],
  [1, 30, 730, 170],
  [2, 510, 662, 230],
] as const;

type Cell = { g: number; r: number; c: number; x: number; y: number; size: number; a: number; ease: number; delay: number };

function loadCollages() {
  return COLLAGES.map(src => {
    const image = new Image();
    image.src = src;
    return image;
  });
}

function makeCells(): Cell[] {
  const cells: Cell[] = [];
  for (let g = 0; g < PIXELS.length; g++)
    for (let r = 0; r < SUB; r++)
      for (let c = 0; c < SUB; c++) cells.push({ g, r, c, x: 0, y: 0, size: 0, a: 0, ease: 0.07 + Math.random() * 0.05, delay: Math.random() * 260 });
  return cells;
}

/** Where each cell sits when the mark fills a box at (left, top) of `size` height. */
function home(cell: Cell, left: number, top: number, height: number, width: number) {
  const unit = Math.min(height / BOUNDS.h, width / BOUNDS.w) * 0.98;
  const ox = left + width / 2 - (BOUNDS.x + BOUNDS.w / 2) * unit;
  const oy = top + height / 2 - (BOUNDS.y + BOUNDS.h / 2) * unit;
  const step = 5 / SUB;
  const [px, py] = PIXELS[cell.g];
  return { x: ox + (px + cell.c * step + step / 2) * unit, y: oy + (py + cell.r * step + step / 2) * unit, size: step * unit };
}

function drawCells(ctx: CanvasRenderingContext2D, cells: Cell[], images: HTMLImageElement[], dark: boolean, gap: number) {
  const swatches = dark ? SWATCH_DARK : SWATCH_LIGHT;
  for (const cell of cells) {
    const [i, sx, sy, ss] = swatches[cell.g];
    const img = images[i];
    if (!img.complete || !img.naturalWidth || cell.a <= 0.01) continue;
    const s = cell.size * gap;
    ctx.globalAlpha = cell.a;
    ctx.drawImage(img, sx + (cell.c * ss) / SUB, sy + (cell.r * ss) / SUB, ss / SUB, ss / SUB, cell.x - s / 2, cell.y - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
}

/** The opening: gathers at [data-mark="intro"], then lands on [data-mark="logo"] and hands over to the real logo. */
export function IntroMark({ onLanded }: { onLanded: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark();
  const reduced = useReduced();
  const landed = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    if (reduced || landed.current) {
      landed.current = true;
      onLanded();
      return;
    }
    const images = loadCollages();
    const cells = makeCells();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const start = performance.now();
    const GATHER = 1300, HOLD = 700;
    let raf = 0;
    let seeded = false;
    const tick = (now: number) => {
      const intro = document.querySelector('[data-mark="intro"]')?.getBoundingClientRect();
      const logo = document.querySelector('[data-mark="logo"]')?.getBoundingClientRect();
      if (!intro || !logo) {
        raf = requestAnimationFrame(tick);
        return;
      }
      // Where there's no room beside the headline (phones), the logo simply appears.
      if (!intro.width) {
        landed.current = true;
        onLanded();
        return;
      }
      const t = now - start;
      const flying = t > GATHER + HOLD;
      if (!seeded) {
        // Start as loose, faint squares around where the mark will form.
        for (const cell of cells) {
          const h = home(cell, intro.left, intro.top, intro.height, intro.width);
          Object.assign(cell, { x: h.x + (Math.random() - 0.5) * intro.width * 0.9, y: h.y + (Math.random() - 0.5) * intro.height * 0.9, size: h.size * 0.6, a: 0 });
        }
        seeded = true;
      }
      let still = true;
      for (const cell of cells) {
        if (t < cell.delay) continue;
        const target = flying ? home(cell, logo.left, logo.top, logo.height, logo.width) : home(cell, intro.left, intro.top, intro.height, intro.width);
        const k = flying ? cell.ease * 1.15 : cell.ease * 0.75;
        cell.x += (target.x - cell.x) * k;
        cell.y += (target.y - cell.y) * k;
        cell.size += (target.size - cell.size) * k;
        cell.a += (1 - cell.a) * 0.08;
        if (Math.abs(target.x - cell.x) + Math.abs(target.y - cell.y) > 0.4) still = false;
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      drawCells(ctx, cells, images, dark, 0.86);
      if (flying && still) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        landed.current = true;
        onLanded();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', size);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      // An interrupted intro lands at once.
      if (!landed.current) {
        landed.current = true;
        onLanded();
      }
    };
  }, [dark, reduced, onLanded]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}

/** A small mark that gathers itself once when it scrolls into view, and rests there. */
export function GatherMark({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dark = useDark();
  const reduced = useReduced();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const images = loadCollages();
    const cells = makeCells();
    let raf = 0;
    let w = 0, h = 0;
    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const rest = () => {
      for (const cell of cells) Object.assign(cell, home(cell, 0, 0, h, w), { a: 1 });
      ctx.clearRect(0, 0, w, h);
      drawCells(ctx, cells, images, dark, 0.86);
    };
    layout();
    for (const img of images) img.onload = () => !raf && rest();
    if (reduced) {
      rest();
      return;
    }
    for (const cell of cells) {
      const t = home(cell, 0, 0, h, w);
      Object.assign(cell, { x: t.x + (Math.random() - 0.5) * w * 0.8, y: t.y + (Math.random() - 0.5) * h * 0.8, size: t.size * 0.5, a: 0 });
    }
    const start = { at: 0 };
    const tick = (now: number) => {
      start.at ||= now;
      let still = true;
      for (const cell of cells) {
        if (now - start.at < cell.delay) {
          still = false;
          continue;
        }
        const t = home(cell, 0, 0, h, w);
        cell.x += (t.x - cell.x) * cell.ease * 0.7;
        cell.y += (t.y - cell.y) * cell.ease * 0.7;
        cell.size += (t.size - cell.size) * cell.ease * 0.7;
        cell.a += (1 - cell.a) * 0.06;
        if (Math.abs(t.x - cell.x) + Math.abs(t.y - cell.y) > 0.2 || cell.a < 0.98) still = false;
      }
      ctx.clearRect(0, 0, w, h);
      drawCells(ctx, cells, images, dark, 0.86);
      raf = still ? 0 : requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    seen.observe(canvas);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [dark, reduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block ${className}`} />;
}

/** Points a reader at a line: a row of small collage-gold squares draws in beneath it as it scrolls into view. */
export function Highlight({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOn(true);
        seen.disconnect();
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <span ref={ref} className={styles.highlight} data-on={on}>
      {children}
    </span>
  );
}
