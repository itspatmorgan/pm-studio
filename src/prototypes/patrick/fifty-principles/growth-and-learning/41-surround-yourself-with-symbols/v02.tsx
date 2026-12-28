/** @studio-id 4r7rmx47zwzjaf6f */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Surround yourself with symbols: Each thing you keep has a piece of you in it.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={41} rest={1} />;
}
