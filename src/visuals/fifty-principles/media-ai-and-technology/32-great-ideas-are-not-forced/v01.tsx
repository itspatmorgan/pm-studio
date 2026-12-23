/** @studio-id 8z16xjpfajzm4b5t */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Great ideas are not forced, they emerge: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={32} />;
}
