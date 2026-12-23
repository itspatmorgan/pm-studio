/** @studio-id jy4wdb5m9634e623 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Master soft power: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={42} />;
}
