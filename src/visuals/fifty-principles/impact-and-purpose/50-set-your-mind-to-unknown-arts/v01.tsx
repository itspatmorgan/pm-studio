/** @studio-id b7j62rqk5hehvm1t */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Set your mind to Unknown Arts: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={50} />;
}
