/** @studio-id yb29cgrd6n3m301j */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Cross boundaries, find intersections: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={14} />;
}
