/** @studio-id 5wvtv0ysyqhtxpzm */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Train your creativity like an athlete: Push, peak, rest, and each round starts a little higher.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={7} rest={1} />;
}
