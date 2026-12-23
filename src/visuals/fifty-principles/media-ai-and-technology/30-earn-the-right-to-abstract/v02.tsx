/** @studio-id pe1b7wwg8ygn48df */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Earn the right to abstract: one feather in four steps, from every barb to a single line. The drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={30} />;
}
