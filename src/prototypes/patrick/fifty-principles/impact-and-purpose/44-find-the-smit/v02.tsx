/** @studio-id 8jjcn6f1y0wjewfx */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Find the SMIT: One thing, and room made for it.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={44} rest={1} />;
}
