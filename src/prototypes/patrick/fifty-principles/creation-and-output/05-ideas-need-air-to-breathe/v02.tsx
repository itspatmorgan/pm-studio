/** @studio-id kdk73m6re6dk8amt */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Ideas need air to breathe: Shut in, it stays a dot. Let out, it grows.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={5} rest={1} />;
}
