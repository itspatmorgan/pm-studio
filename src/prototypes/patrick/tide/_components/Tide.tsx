import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from '@/systems/website/components/button';
import { useReduced } from '@/systems/website/components/theme-hooks';

// A clock you read by the water. The sea comes up over the hour and goes out again twice a day, the sun and the moon cross above it,
// and the paper darkens with the light. Dragging across it goes through the day. The tide is a plain twelve-hour-and-25-minute wave, not
// a forecast for anywhere.

export type Style = 'lines' | 'cut' | 'dots';
export type Look = {
  style: Style;
  /** The color of the water. */
  water: string;
  paper: string;
  night: string;
  sun: string;
  /** How high the waves are. 1 is a light breeze. */
  swell: number;
  /** How many waves there are between the horizon and the shore. */
  waves: number;
  /** How rough it is, from 0 to 1. */
  wind: number;
  /** How large the hour is set. 1 fills the width. */
  type: number;
};
export const calm: Look = { style: 'lines', water: '#2148c7', paper: '#f3eee3', night: '#0b1230', sun: '#ea5b2c', swell: 1, waves: 22, wind: 0.25, type: 1 };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number, a: number, b: number) => {
  const k = clamp((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
const PERIOD = 12.42;
const HIGH = 10.3;
/** How high the water is, from 0 at low tide to 1 at high. */
const level = (h: number) => 0.5 + 0.5 * Math.cos(((h - HIGH) / PERIOD) * Math.PI * 2);
const daylight = (h: number) => smooth(h, 5, 7.5) * (1 - smooth(h, 18, 20.5));
const say = (h: number) => `${Math.floor(h) % 24}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const clock = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};

export function Tide({ look: some = {}, hour: start }: { look?: Partial<Look>; hour?: number }) {
  const look = { ...calm, ...some };
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const [hour, setHour] = useState<number | null>(start ?? null);
  const want = useRef({ look, hour });
  want.current = { look, hour };
  const shown = useRef<number | null>(null);
  const pointer = useRef({ x: -999, y: -999, on: 0 });
  const held = useRef<{ x: number; from: number } | null>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let raf = 0;
    const draw = (now: number) => {
      const { look, hour } = want.current;
      const aim = hour ?? clock();
      shown.current = shown.current === null || reduced ? aim : shown.current + (aim - shown.current) * 0.14;
      const h = shown.current;
      const t = reduced ? 0 : now / 1000;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = el.offsetWidth;
      const H = el.offsetHeight;
      if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) {
        el.width = Math.round(W * dpr);
        el.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const light = daylight(h);
      const bg = mix(look.night, look.paper, light);
      const ink = mix(mix(look.water, '#ffffff', 0.62), look.water, light);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // The sun crosses from six to eighteen, and the moon has the rest.
      const disc = (at: number, r: number, color: string) => {
        if (at < -0.1 || at > 1.1) return;
        ctx.beginPath();
        ctx.arc(W * (0.06 + at * 0.88), H * (0.62 - Math.sin(clamp(at) * Math.PI) * 0.4), r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      };
      const r = Math.min(W, H) * 0.085;
      disc((h - 6) / 13, r, look.sun);
      disc(((h + 24 - 19) % 24) / 11, r * 0.8, mix(look.paper, '#ffffff', 0.3));

      const text = say(h);
      const size = Math.min(W * 0.4, H * 0.72) * look.type;
      ctx.font = `600 ${size}px "Geist Variable", sans-serif`;
      ctx.letterSpacing = `${-size * 0.055}px`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ink;
      ctx.fillText(text, W / 2 - size * 0.02, H * 0.5);

      const top = H * (0.74 - level(h) * 0.42);
      const n = Math.max(2, Math.round(look.waves));
      const p = pointer.current;
      const step = look.style === 'dots' ? Math.max(9, W / 110) : 6;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        const base = top + (H + 30 - top) * k ** 1.25;
        const high = look.swell * (3 + 20 * k);
        const y = (x: number) => {
          const u = x / 260;
          const wave = Math.sin(u * 1.1 + t * 0.55 + i * 0.9) * 0.6 + Math.sin(u * 2.3 - t * 0.4 + i * 1.7) * 0.3;
          const rough = (Math.sin(u * 6.1 + t * 1.6 + i * 2.3) * 0.5 + Math.sin(u * 11.3 - t * 2.1 + i) * 0.3) * look.wind;
          const near = p.on * Math.exp(-(((x - p.x) / 110) ** 2) - ((base - p.y) / 120) ** 2) * 34;
          return base + (wave + rough) * high - near;
        };
        if (look.style === 'dots') {
          ctx.fillStyle = bg;
          ctx.globalAlpha = 0.2;
          ctx.fillRect(0, base, W, H);
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink;
          for (let x = (i % 2) * step * 0.5; x < W + step; x += step) {
            const v = y(x);
            ctx.beginPath();
            ctx.arc(x, v, Math.max(0.5, (0.22 + 0.2 * clamp(0.5 + (base - v) / (high * 2 + 1))) * step * (0.5 + k * 0.6)), 0, Math.PI * 2);
            ctx.fill();
          }
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(-10, y(-10));
        for (let x = -10 + step; x < W + step * 2; x += step) ctx.lineTo(x, y(x));
        if (look.style === 'lines') {
          const edge = new Path2D();
          edge.moveTo(-10, y(-10));
          for (let x = -10 + step; x < W + step * 2; x += step) edge.lineTo(x, y(x));
          ctx.lineTo(W + 20, H + 60);
          ctx.lineTo(-20, H + 60);
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = bg;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ink;
          ctx.lineWidth = 1 + k * 1.6;
          ctx.stroke(edge);
        } else {
          ctx.lineTo(W + 20, H + 60);
          ctx.lineTo(-20, H + 60);
          ctx.globalAlpha = 0.94;
          ctx.fillStyle = mix(mix(bg, ink, 0.28), mix(ink, '#000000', 0.25), k);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    const go = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    void document.fonts?.load('600 100px "Geist Variable"').then(go);
    go();
    const size = new ResizeObserver(go);
    size.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
    };
  }, [reduced, hour, some]);

  const at = hour ?? clock();
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    pointer.current = { x: e.clientX - box.left, y: e.clientY - box.top, on: e.pointerType === 'mouse' ? 1 : 0 };
    if (held.current) setHour(Math.max(0, Math.min(23.98, held.current.from + ((e.clientX - held.current.x) / box.width) * 24)));
  };
  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Time of day"
        aria-valuemin={0}
        aria-valuemax={24}
        aria-valuenow={Math.round(at * 10) / 10}
        aria-valuetext={`${say(at)}, ${Math.round(level(at) * 100)}% of high tide`}
        className="absolute inset-0 cursor-ew-resize touch-none outline-none select-none"
        onPointerDown={e => {
          e.currentTarget.setPointerCapture(e.pointerId);
          held.current = { x: e.clientX, from: at };
        }}
        onPointerMove={move}
        onPointerUp={() => void (held.current = null)}
        onPointerCancel={() => void (held.current = null)}
        onPointerLeave={() => void (pointer.current.on = 0)}
        onKeyDown={e => {
          const by = { ArrowRight: 0.25, ArrowLeft: -0.25 }[e.key];
          if (by) setHour(Math.max(0, Math.min(23.98, at + by)));
        }}
      >
        <canvas ref={canvas} aria-hidden="true" className="block size-full" />
      </div>
      {hour !== null && start === undefined && (
        <Button size="lg" onClick={() => setHour(null)} className="absolute top-5 left-5">
          Back to now
        </Button>
      )}
    </main>
  );
}
