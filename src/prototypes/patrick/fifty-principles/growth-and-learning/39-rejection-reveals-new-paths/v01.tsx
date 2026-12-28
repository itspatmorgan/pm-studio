/** @studio-id 9pb3q4h1925cmd23 */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Rejection reveals new paths: the first drawing the site had.
const { L, P, clip, mix } = pen;
const draw: Drawing = t => {
  const out: Stroke[] = [];
  const grow = (x: number, y: number, dir: number, deep: number, shut: boolean) => {
    const k = clip(t * 5 - deep);
    if (k <= 0 || deep > 4) return;
    const [p, q] = [x + 22, y + dir];
    out.push([P([[x, y], [mix(x, p, k), mix(y, q, k)]]), shut ? 0.6 : 1.1]);
    if (shut) return void (k === 1 && out.push([L(p, q - 6, p, q + 6), 3]));
    if (k === 1) [-1, 1].forEach(s => grow(p, q, (s * 18) / (deep + 1), deep + 1, deep === 1 && s === -1 && dir < 0));
  };
  grow(6, 45, 0, 0, false);
  return out;
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={39} draw={draw} />;
}
