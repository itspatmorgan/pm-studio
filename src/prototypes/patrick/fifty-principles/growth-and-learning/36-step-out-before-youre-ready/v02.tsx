/** @studio-id ak9s9sjak8mvh1a7 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Step out before you’re ready: Off the last step, and the next one only just there.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={36} rest={1} />;
}
