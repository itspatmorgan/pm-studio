/** @studio-id fm1tcnxkjwvyv0pq */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Earn the right to abstract: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected' });

export default function Version() {
  return <Plate format={visual.format} number={30} />;
}
