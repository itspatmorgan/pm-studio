/** @studio-id v0erkdfxn3mybg0z */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Create from a place of love: It starts small and solid, and goes out and out.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={15} rest={1} />;
}
