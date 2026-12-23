/** @studio-id qeyp7jy9z73w3jyx */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Improvise, processize, productize: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={43} />;
}
