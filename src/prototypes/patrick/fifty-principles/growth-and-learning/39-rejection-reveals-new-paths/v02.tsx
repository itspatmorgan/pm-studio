/** @studio-id 58fsqx99j99vjhxw */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Rejection reveals new paths: Shut. So, round it, two ways.
const { L, P, R, clip, mix } = pen;
const draw: Drawing = t => {
  const to = clip(t, 0, 0.35);
  const go = (s: number) => {
    const far = clip(t, 0.35, 1) * 88;
    return P([[52, 45], [52, 45 + s * Math.min(31, far)], ...(far > 31 ? [[52 + far - 31, 45 + s * 31]] : [])]);
  };
  return [[L(10, 45, mix(10, 52, to), 45), 2.2], [R(62, 25, 9, 40), 'fill'], [t > 0.35 ? go(-1) + go(1) : '', 2.2]];
};

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={39} draw={draw} rest={1} />;
}
