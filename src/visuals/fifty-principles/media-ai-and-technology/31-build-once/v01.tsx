/** @studio-id c44eej4kdgzc2f9t */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Build once, scale infinitely: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={31} />;
}
