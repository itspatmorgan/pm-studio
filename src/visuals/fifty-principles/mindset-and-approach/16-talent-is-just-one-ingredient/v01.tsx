/** @studio-id 7mc7dx2tds2g0f9q */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Talent is just one ingredient: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={16} />;
}
