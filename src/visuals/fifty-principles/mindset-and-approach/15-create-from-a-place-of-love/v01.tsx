/** @studio-id r6rtjz32b8nw6zw9 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Create from a place of love: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={15} />;
}
