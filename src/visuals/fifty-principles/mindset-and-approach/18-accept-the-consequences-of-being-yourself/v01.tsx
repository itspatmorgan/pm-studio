/** @studio-id 3z7hp9sdmy1q5vbe */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Accept the consequences of being yourself: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={18} />;
}
