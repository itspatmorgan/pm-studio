/** @studio-id g8w2xbd5g5qptnae */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Build once, scale infinitely: One, and every step after is free.
const { R, range } = pen;
const widths = [32, 22, 14, 9, 6];
const draw: Drawing = t => widths.flatMap((w, i) => {
  const [many, gap] = [2 ** i, [0, 3, 2.4, 1.8, 1.3][i]];
  const h = (70 - gap * (many - 1)) / many;
  const x = 10 + widths.slice(0, i).reduce((a, b) => a + b + 3.6, 0);
  return t * 5 >= i ? range(many).map((j): Stroke => [R(x, 10 + j * (h + gap), w, h), i ? 0.8 : 'fill']) : [];
});

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={31} draw={draw} rest={1} />;
}
