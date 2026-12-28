/** @studio-id g8w2xbd5g5qptnae */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Build once, scale infinitely: One, and every step after is free.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={31} rest={1} />;
}
