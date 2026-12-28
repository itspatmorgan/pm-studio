/** @studio-id 4ntwfymvp1dcncbf */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be radically pragmatic: As high as it will go, and still tied to the ground.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={17} rest={1} />;
}
