/** @studio-id ry342dek61xht33w */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Have faith and act on it: Nothing, nothing, nothing, and then.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={48} rest={1} />;
}
