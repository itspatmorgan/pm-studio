/** @studio-id c52yzqe1q5deyed8 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be willing to be a nobody: One leaves the crowd, and has nothing yet.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={10} rest={1} />;
}
