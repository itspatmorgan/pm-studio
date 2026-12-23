/** @studio-id 9y5qsjf5h53wt9zj */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// What you’re meant to do is often not what you think you should do: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={40} />;
}
