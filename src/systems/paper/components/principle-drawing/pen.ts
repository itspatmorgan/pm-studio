import { random } from '../dividing-field';

// What the fifty drawings are drawn with. Each gives a path on a 120 by 90 sheet.

/** A path, and its line weight, or 'fill'. A third value makes it fainter. */
export type Stroke = [d: string, weight?: number | 'fill', opacity?: number];
export type Drawing = (t: number) => Stroke[];

export const n = (v: number) => v.toFixed(2);
export const L = (a: number, b: number, c: number, d: number) => `M${n(a)} ${n(b)}L${n(c)} ${n(d)}`;
export const C = (x: number, y: number, r: number) => (r <= 0.05 ? '' : `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`);
export const R = (x: number, y: number, w: number, h: number) => (w <= 0 || h <= 0 ? '' : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`);
export const P = (pts: number[][], close = false) => (pts.length ? `M${pts.map(p => `${n(p[0])} ${n(p[1])}`).join('L')}${close ? 'z' : ''}` : '');
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clip = (t: number, a = 0, b = 1) => Math.max(0, Math.min(1, (t - a) / (b - a)));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const range = (k: number) => Array.from({ length: Math.max(0, Math.round(k)) }, (_, i) => i);
/** A curve, drawn as far as `to`. */
export const curve = (f: (u: number) => [number, number], to = 1, steps = 90) => P(range(steps * to + 1).map(i => f(i / steps)));
export const spread = (seed: number, k: number) => {
  const r = random(seed);
  return range(k).map(() => [r(), r(), r()]);
};
export const poly = (x: number, y: number, r: number, sides: number, turn = 0) => P(range(sides).map(i => [x + Math.cos(turn + (i / sides) * Math.PI * 2) * r, y + Math.sin(turn + (i / sides) * Math.PI * 2) * r]), true);
export const TAU = Math.PI * 2;
