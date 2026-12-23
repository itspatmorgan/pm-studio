/** @studio-id s024fk8w8xec00tm */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Aim for “best in the world, bar none”: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={46} />;
}
