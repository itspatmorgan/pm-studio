/** @studio-id mz1cbzqr2x0sq7jq */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Explore the edges first: Right round the outside first, and then in to the middle.
const { C, P, clip, mix } = pen;
const line = (pts: number[][]) => {
  const long = pts.slice(1).map((p, i) => Math.abs(p[0] - pts[i][0]) + Math.abs(p[1] - pts[i][1]));
  // Drawn as far as `k`, with the point it has reached last.
  return (k: number) => {
    let far = k * long.reduce((a, b) => a + b, 0);
    const out = [pts[0]];
    long.forEach((l, i) => {
      if (far <= 0) return;
      const u = Math.min(1, far / l);
      out.push([mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)]);
      far -= l;
    });
    return out;
  };
};
const edge = line([[14, 78], [14, 12], [106, 12], [106, 78], [14, 78]]);
const inside = line([[25, 78], [25, 21], [95, 21], [95, 69], [36, 69], [36, 30], [84, 30], [84, 60], [47, 60], [47, 39], [73, 39], [73, 50], [60, 50]]);
const draw: Drawing = t => {
  const [round, on] = [edge(clip(t, 0, 0.5)), inside(clip(t, 0.5, 1))];
  const [x, y] = t < 0.5 ? round[round.length - 1] : on[on.length - 1];
  return [[P(round, t >= 0.5), 3], [t > 0.5 ? P(on) : '', 0.8], [C(x, y, 3.2), 'fill']];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={6} draw={draw} rest={1} />;
}
