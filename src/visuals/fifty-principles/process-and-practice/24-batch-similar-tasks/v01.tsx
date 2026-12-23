/** @studio-id 5p5g6w2hm1c2ghhj */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Batch similar tasks: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={24} />;
}
