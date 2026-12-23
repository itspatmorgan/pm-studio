/** @studio-id 3xxcyzb5qvskp808 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Have faith and act on it: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={48} />;
}
