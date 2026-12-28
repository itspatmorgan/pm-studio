/** @studio-id da3t8mcevyd658ec */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Commit to the bit: From one corner to the other, edge to edge.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={20} rest={1} />;
}
