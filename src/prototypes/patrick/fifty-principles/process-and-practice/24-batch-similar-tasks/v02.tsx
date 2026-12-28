/** @studio-id ev4f1qav4bgyqzr9 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Batch similar tasks: Like with like.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={24} rest={1} />;
}
