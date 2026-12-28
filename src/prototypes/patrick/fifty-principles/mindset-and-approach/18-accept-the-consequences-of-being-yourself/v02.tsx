/** @studio-id bjw4rkhtrdwj7473 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Accept the consequences of being yourself: Everyone else turns. You keep going.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={18} rest={1} />;
}
