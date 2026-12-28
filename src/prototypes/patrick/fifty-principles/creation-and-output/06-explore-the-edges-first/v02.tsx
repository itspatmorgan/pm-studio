/** @studio-id mz1cbzqr2x0sq7jq */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Explore the edges first: Right round the outside first, and then in to the middle.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={6} rest={1} />;
}
