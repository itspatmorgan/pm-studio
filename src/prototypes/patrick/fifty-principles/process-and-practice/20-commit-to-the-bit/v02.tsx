/** @studio-id da3t8mcevyd658ec */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Commit to the bit: From one corner to the other, edge to edge.
const { P, R, clip, mix } = pen;
const draw: Drawing = t => {
  const [w, h, a, b] = [92, 64, 26, 18];
  const [x, y] = [14, 77];
  const k = clip(t, 0, 0.999);
  // The band fills its frame's two corners exactly, and grows along the diagonal.
  const lead = k * 2;
  const cut = (px: number, py: number) => px / w + py / h;
  const shape = [[0, 0], [a, 0], [w, h - b], [w, h], [w - a, h], [0, b]];
  const kept: number[][] = [];
  shape.forEach((p, i) => {
    const q = shape[(i + 1) % shape.length];
    const [c, d] = [cut(p[0], p[1]), cut(q[0], q[1])];
    if (c <= lead) kept.push(p);
    if (c <= lead !== d <= lead) kept.push([mix(p[0], q[0], (lead - c) / (d - c)), mix(p[1], q[1], (lead - c) / (d - c))]);
  });
  return [[R(x, y - h, w, h), 0.9], [P((t > 0.998 ? shape : kept).map(([p, q]) => [x + p, y - q]), true), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={20} draw={draw} rest={1} />;
}
