/** @studio-id q2rxs3c653c3mek2 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Make first, understand later: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={3} />;
}
