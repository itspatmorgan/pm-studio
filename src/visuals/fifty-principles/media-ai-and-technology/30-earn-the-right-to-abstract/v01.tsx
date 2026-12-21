/** @studio-id fm1tcnxkjwvyv0pq */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing, type Stroke } from '@/systems/paper/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Earn the right to abstract: Picasso’s bull, down to what makes it a bull.
const { L, clip, range } = pen;
const bull: Drawing = t => [
  ['M24 40C34 28 50 34 62 33C76 32 90 30 97 37C103 44 99 54 93 58C74 64 54 62 40 57C30 56 22 50 24 40z', 0.8, 1 - clip(t, 0.5, 0.75)],
  ...range(24).map((i): Stroke => [L(33 + i * 2.6, 37 + Math.sin(i) * 2, 30 + i * 2.6, 54 + Math.cos(i * 2) * 3), 0.5, 1 - clip(t, i * 0.015, 0.1 + i * 0.015)]),
  ['M38 57v20h6l2-18M52 61v16h5l2-15M80 61l1 16h5l1-18M92 58l2 19h4l0-26', 0.8, 1 - clip(t, 0.5, 0.75)],
  ['M24 41C17 42 13 47 14 52C18 55 24 53 28 50', 0.8, 1 - clip(t, 0.5, 0.75)],
  ['M20 41C13 38 12 29 17 25M27 37C27 30 32 26 37 27', 1.6],
  ['M27 37C52 30 80 30 97 38L97 77M27 37C18 42 16 50 24 51C36 55 40 60 42 77M42 60C62 64 80 63 94 56M98 40C107 44 105 56 108 62', 1.8, clip(t, 0.45, 0.85)],
];

export const visual = defineVisual({ format: 'figure', type: 'page-figure' });

export default function Version() {
  return <Plate format={visual.format} number={30} draw={bull} />;
}
