/** @studio-id t782zv6q5x1639hh */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Partner with AI, don’t just use it: One smooth, one stepped, taking turns to lead.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={28} rest={1} />;
}
