/** @studio-id p82t70aqvvcfs8w9 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Train your creativity like an athlete: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={7} />;
}
