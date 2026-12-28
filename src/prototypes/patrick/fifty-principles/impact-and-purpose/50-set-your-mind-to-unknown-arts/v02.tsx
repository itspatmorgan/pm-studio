/** @studio-id gxyqn6q8ktqea48m */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Set your mind to Unknown Arts: A way out of the labyrinth, and on into what's outside.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={50} rest={1} />;
}
