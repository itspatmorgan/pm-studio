/** @studio-id ky8j0e7aheb068nj */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Surround yourself with symbols: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={41} />;
}
