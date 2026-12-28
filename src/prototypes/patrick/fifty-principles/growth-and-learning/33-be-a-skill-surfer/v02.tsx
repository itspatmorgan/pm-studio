/** @studio-id v2ykyjb7vjqycja4 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be a skill surfer: The wave does the carrying.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={33} rest={1} />;
}
