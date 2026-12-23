/** @studio-id 4ryg7aa6f7phsstr */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Use constraints as fuel: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={23} />;
}
