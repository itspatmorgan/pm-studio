/** @studio-id e8pw5hg6qvqqznt1 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Partner with AI, don’t just use it: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={28} />;
}
