/** @studio-id 6y20a58bjfzhh4w4 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Balance the advanced with the acceptable: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={45} />;
}
