import { useCallback, useEffect, useRef, useState } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { Item, Plate } from './grid';
import { Story } from './story';

// The pixel mark, in motion. It's a P in braille: four raised dots, drawn as squares. The same pixels leave it to spell
// the rest of the name, multiply into a pattern that swells like water, and come back together as the icon.

type Spot = { x: number; y: number; size: number };
type Scene = { say: string; ms: number };
const scenes: Scene[] = [
  { say: 'Four raised dots are the letter P.', ms: 4200 },
  { say: 'Seven letters spell my first name.', ms: 4600 },
  { say: 'Repeated, it makes a pattern that moves.', ms: 5600 },
  { say: 'On a tile, it’s the icon for this site.', ms: 4200 },
];
const MOVE = 900;
const SPREAD = 420;
const COUNT = 96;

// Each letter by its raised dots: 1 to 3 down the left, 4 to 6 down the right.
const P = [1, 2, 3, 4];
const NAME = [P, [1], [2, 3, 4, 5], [1, 2, 3, 5], [2, 4], [1, 4], [1, 3]];
/** A pixel is 5 units wide, on a pitch of 7, as the mark is drawn. */
const dot = (n: number, x: number, y: number, unit: number): Spot => ({ x: x + (n > 3 ? 7 : 0) * unit, y: y + ((n - 1) % 3) * 7 * unit, size: 5 * unit });
const letter = (dots: number[], cx: number, cy: number, unit: number) => dots.map(n => dot(n, cx - 6 * unit, cy - 9.5 * unit, unit));

/** Where every pixel goes in a scene. Scenes with fewer spots stack several pixels on each, so they split as they leave. */
function spots(scene: number, w: number, h: number): Spot[] {
  const small = Math.min(w / 2, h);
  if (scene === 1) {
    const unit = Math.min(w / 190, h / 46);
    return NAME.flatMap((dots, i) => letter(dots, w / 2 + (i - 3) * 23 * unit, h / 2, unit));
  }
  if (scene === 2) {
    const cols = w < 560 ? 4 : 8;
    const rows = 24 / cols;
    const unit = Math.min(w / (cols * 17), h / (rows * 24));
    return Array.from({ length: 24 }, (_, i) => letter(P, w / 2 + ((i % cols) - (cols - 1) / 2) * 17 * unit, h / 2 + (Math.floor(i / cols) - (rows - 1) / 2) * 24 * unit, unit)).flat();
  }
  const unit = (small * (scene === 3 ? 0.34 : 0.56)) / 19;
  return letter(P, w / 2, h / 2, unit);
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** The mark's canvas, which fills what holds it, and where it is in its story. */
export function useMark(shape: string, told?: { at: number; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const clock = useRef(0);
  const from = useRef(0);
  const still = reduced || (typeof document !== 'undefined' && document.documentElement.dataset.previewSurface === 'embed');
  const running = onScreen && !still && told?.playing !== false;

  const go = useCallback(
    (next: number) => {
      from.current = at;
      clock.current = 0;
      setAt(next);
    },
    [at],
  );

  const asked = told?.at;
  useEffect(() => {
    if (asked !== undefined && asked !== at) go(asked);
  }, [asked, at, go]);

  useEffect(() => {
    if (!canvas.current) return;
    const seen = new IntersectionObserver(([entry]) => setOnScreen(entry.intersectionRatio > 0.35), { threshold: [0, 0.35, 1] });
    seen.observe(canvas.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let raf = 0;
    let last = 0;
    const draw = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ink = getComputedStyle(el).color;
      const t = still ? Infinity : clock.current;
      const a = spots(from.current, w, h);
      const b = spots(at, w, h);
      const settled = clamp((t - MOVE) / SPREAD);
      ctx.fillStyle = ink;

      // The dots of the cell that stay flat, and the tile the icon sits on, arrive once the pixels have.
      if (at === 0) {
        ctx.globalAlpha = 0.07 * settled;
        const unit = b[0].size / 5;
        for (const n of [5, 6]) square(ctx, dot(n, b[0].x, b[0].y, unit), 0.12);
      }
      if (at === 3) {
        ctx.globalAlpha = 0.14 * settled;
        const unit = b[0].size / 5;
        const side = 28 * unit;
        ctx.beginPath();
        ctx.roundRect(w / 2 - side / 2, h / 2 - side / 2, side, side, 6.2 * unit);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < COUNT; i++) {
        const s = a[i % a.length];
        const e = b[i % b.length];
        const wait = (Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1) * SPREAD;
        const k = from.current === at ? 1 : clamp((t - wait) / MOVE);
        // Pixels travel the way pixels do: across, then down.
        const across = ease(clamp(k / 0.6));
        const down = ease(clamp((k - 0.4) / 0.6));
        let size = s.size + (e.size - s.size) * ease(k);
        let x = s.x + (e.x - s.x) * across;
        let y = s.y + (e.y - s.y) * down;
        if (at === 2 && t !== Infinity) {
          const swell = 1 - 0.5 * settled * (0.5 + 0.5 * Math.sin(t / 420 - (x + y) / (w / 9)));
          x += (size * (1 - swell)) / 2;
          y += (size * (1 - swell)) / 2;
          size *= swell;
        }
        square(ctx, { x, y, size }, 0.12);
      }
    };
    const frame = (now: number) => {
      const step = last ? Math.min(50, now - last) : 0;
      last = now;
      clock.current += step;
      if (clock.current >= scenes[at].ms && asked === undefined) return go((at + 1) % scenes.length);
      draw();
      raf = requestAnimationFrame(frame);
    };
    if (running) raf = requestAnimationFrame(frame);
    else draw();
    const size = new ResizeObserver(draw);
    size.observe(el);
    // Its ink follows the page between light and dark.
    const theme = new MutationObserver(draw);
    const themed = el.closest('[data-color-mode]');
    if (themed) theme.observe(themed, { attributes: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      theme.disconnect();
    };
  }, [at, running, still, go, asked]);

  return {
    drawing: <canvas ref={canvas} role="img" aria-label="Four squares make the letter P in braille. They spell Patrick, become a pattern, and return as an icon." className={`block w-full ${shape}`} />,
    story: <Story label="Pixel Mark" lines={scenes.map(s => s.say)} at={at} running={running} through={() => (still ? 0 : clock.current / scenes[at].ms)} onPick={go} />,
  };
}

export function MarkItem() {
  const { drawing, story } = useMark('aspect-square md:aspect-[2/1]');
  return (
    <Item
      name="Pixel Mark"
      href="https://itspatmorgan.com/lab/pixel-mark"
      figure={
        <Plate dots>{drawing}</Plate>
      }
      index={story}
    >
      An identity I designed from four pixels: the letter P in braille. Personal but not literal, clear at small sizes, and made to move.
    </Item>
  );
}

function square(ctx: CanvasRenderingContext2D, { x, y, size }: Spot, round: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, size * round);
  ctx.fill();
}
