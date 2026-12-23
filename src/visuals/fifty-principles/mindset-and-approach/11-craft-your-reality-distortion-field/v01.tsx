/** @studio-id mbdgy6h11rzysd7s */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Craft your reality distortion field: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={11} />;
}
