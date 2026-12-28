/** @studio-id avf6tze47savpxbe */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Embrace the taste gap: What you can see, what you can make, and the gap closing between them.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={8} rest={1} />;
}
