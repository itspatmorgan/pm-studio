/** @studio-id 55mk76fv3fe5hb7r */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be prolific. Quantity is the path to quality.: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={1} />;
}
