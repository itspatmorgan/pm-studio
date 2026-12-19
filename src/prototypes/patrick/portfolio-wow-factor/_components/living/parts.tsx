import { useRef } from 'react';
import { useDark } from '@/systems/website/components/theme-hooks';
import { clamp, ease, mix, useCanvas } from './draw';

// Design Studio in fourteen parts. A prototype, a canvas, a diagram and a document are the same parts laid out four ways, and
// they share one corner, because they share one design system.

type Kind = 'open' | 'solid' | 'hatch' | 'tint' | 'line';
type Box = [x: number, y: number, w: number, h: number, kind: Kind];
type Arrow = [x: number, y: number, x2: number, y2: number];

export const makes = ['prototype', 'canvas', 'diagram', 'document'] as const;

// On a sheet 120 across and 76 down.
const layouts: Box[][] = [
  // Prototype: a window with its navigation, a chart, a list and one action.
  [[6, 5, 108, 66, 'open'], [6, 5, 24, 66, 'tint'], [10, 10, 7, 7, 'solid'], [10, 23, 16, 3, 'line'], [10, 30, 16, 3, 'line'], [10, 37, 16, 3, 'line'], [36, 11, 30, 5, 'solid'], [92, 10, 17, 7, 'solid'], [36, 22, 34, 20, 'hatch'], [75, 22, 34, 20, 'open'], [36, 48, 73, 5, 'open'], [36, 55, 73, 5, 'open'], [36, 62, 73, 5, 'open'], [79, 27, 20, 3, 'line']],
  // Canvas: screens and notes pinned side by side.
  [[6, 7, 40, 27, 'open'], [51, 7, 30, 27, 'hatch'], [10, 12, 6, 6, 'solid'], [10, 22, 22, 3, 'line'], [10, 27, 14, 3, 'line'], [90, 12, 16, 3, 'line'], [55, 42, 26, 4, 'solid'], [6, 42, 18, 18, 'tint'], [28, 42, 18, 28, 'open'], [86, 7, 28, 18, 'tint'], [86, 31, 28, 39, 'open'], [51, 50, 30, 20, 'open'], [90, 36, 20, 12, 'hatch'], [90, 53, 18, 3, 'line']],
  // Diagram: a flow, with a choice in it.
  [[5, 30, 24, 15, 'solid'], [40, 30, 24, 15, 'open'], [75, 10, 24, 15, 'hatch'], [10, 36, 0, 0, 'line'], [45, 36, 14, 3, 'line'], [80, 16, 0, 0, 'line'], [80, 55, 14, 3, 'line'], [75, 50, 24, 15, 'open'], [106, 14, 8, 8, 'tint'], [106, 54, 8, 8, 'solid'], [40, 8, 24, 10, 'tint'], [40, 58, 24, 10, 'tint'], [45, 11.5, 14, 3, 'line'], [45, 61.5, 14, 3, 'line']],
  // Document: one page, set to read.
  [[30, 4, 60, 69, 'open'], [38, 28, 44, 17, 'hatch'], [38, 11, 5, 5, 'solid'], [38, 49, 44, 2.4, 'line'], [38, 53.5, 44, 2.4, 'line'], [38, 58, 28, 2.4, 'line'], [46, 11, 30, 5, 'solid'], [8, 28, 16, 17, 'tint'], [38, 20, 44, 2.4, 'line'], [38, 24, 32, 2.4, 'line'], [96, 28, 16, 9, 'open'], [96, 41, 16, 9, 'open'], [38, 64, 44, 2.4, 'line'], [99, 31, 9, 2.4, 'line']],
];
const arrows: Arrow[][] = [[], [], [[29, 37.5, 40, 37.5], [64, 34, 75, 17.5], [64, 41, 75, 57.5], [99, 18, 106, 18], [99, 58, 106, 58], [52, 18, 52, 30], [52, 45, 52, 58]], []];

export function Parts({ make, corner }: { make: number; corner: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const was = useRef({ from: layouts[make].map(b => b.slice(0, 4) as number[]), now: layouts[make].map(b => b.slice(0, 4) as number[]), kinds: make, to: make, at: -1e4, corner });
  const dark = useDark(root);
  useCanvas(canvas, ({ ctx, w, h, ink, now, still }) => {
    const s = was.current;
    if (s.to !== make) Object.assign(s, { from: s.now.map(b => [...b]), kinds: s.to, to: make, at: now });
    const u = Math.min(w / 120, h / 76);
    const [ox, oy] = [(w - u * 120) / 2, (h - u * 76) / 2];
    s.corner += (corner - s.corner) * (still ? 1 : 0.28);
    if (Math.abs(corner - s.corner) < 0.05) s.corner = corner;
    const age = still ? 1e4 : now - s.at;
    const round = (bw: number, bh: number) => Math.min((s.corner * u) / 6.4, bw / 2, bh / 2);
    ctx.strokeStyle = ctx.fillStyle = ink;
    ctx.lineWidth = 1.25;

    const shape = (b: number[]) => {
      ctx.beginPath();
      ctx.roundRect(b[0], b[1], Math.max(0, b[2]), Math.max(0, b[3]), round(b[2], b[3]));
    };
    const paint = (kind: Kind, b: number[], a: number) => {
      if (a <= 0 || b[2] < 0.5) return;
      ctx.save();
      shape(b);
      if (kind === 'solid') {
        ctx.globalAlpha = a * (dark ? 0.85 : 0.9);
        ctx.fill();
      } else if (kind === 'line') {
        ctx.globalAlpha = a * 0.28;
        ctx.fill();
      } else if (kind === 'tint') {
        ctx.globalAlpha = a * 0.09;
        ctx.fill();
      } else if (kind === 'hatch') {
        ctx.clip();
        ctx.globalAlpha = a * 0.55;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        for (let c = -b[3]; c < b[2]; c += 5.5) {
          ctx.moveTo(b[0] + c, b[1] + b[3]);
          ctx.lineTo(b[0] + c + b[3], b[1]);
        }
        ctx.stroke();
      }
      ctx.restore();
      if (kind !== 'line' && kind !== 'solid') {
        ctx.globalAlpha = a;
        shape(b);
        ctx.stroke();
      }
    };
    layouts[make].forEach((to, i) => {
      const t = ease(clamp((age - i * 26) / 700));
      const n = (s.now[i] = [0, 1, 2, 3].map(j => mix(s.from[i][j], to[j] as number, t)));
      const b = [ox + n[0] * u, oy + n[1] * u, n[2] * u, n[3] * u];
      const old = layouts[s.kinds][i][4];
      if (old === to[4]) paint(old, b, 1);
      else {
        paint(old, b, 1 - t);
        paint(to[4], b, t);
      }
    });
    const drawnArrows = (which: number, a: number) => {
      ctx.globalAlpha = a;
      for (const [x, y, x2, y2] of arrows[which]) {
        const [ax, ay, bx, by] = [ox + x * u, oy + y * u, ox + x2 * u, oy + y2 * u];
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        if (ay === by || ax === bx) ctx.lineTo(bx, by);
        else ctx.bezierCurveTo((ax + bx) / 2, ay, (ax + bx) / 2, by, bx, by);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawnArrows(make, clamp((age - 700) / 300));
    ctx.globalAlpha = 1;
    return age < 1300 || s.corner !== corner;
  });
  return (
    <div ref={root} className="relative aspect-[120/76]">
      <canvas ref={canvas} data-figure="parts" role="img" aria-label={`A ${makes[make]}, drawn from fourteen parts`} className="absolute inset-0 size-full" />
    </div>
  );
}
