/** @studio-id w3hm77jq6nd2nh3a */
import { defineVisual } from '@module/visuals';
import { pen, type Drawing } from '@/systems/uads/components/principle-drawing';
import { Plate } from '../../_components/Plate';

// Balance execution and exploration: One line, with a detour exactly as long as the road.
const { TAU, curve } = pen;
const r = 100 / TAU;
const at = (s: number): [number, number] => (s < 50 ? [10 + s, 62] : s < 150 ? [60 + Math.sin((s - 50) / r) * r, 62 - r + Math.cos((s - 50) / r) * r] : [s - 90, 62]);
const draw: Drawing = t => [[curve(u => at(u * 200), t, 200), 2.4]];

export const visual = defineVisual({ format: 'figure', type: 'illustration' });

export default function Version() {
  return <Plate format={visual.format} number={21} draw={draw} rest={1} />;
}
