/** @studio-id 57pxgvxdsag8vx08 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Join the scalable class: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={47} />;
}
