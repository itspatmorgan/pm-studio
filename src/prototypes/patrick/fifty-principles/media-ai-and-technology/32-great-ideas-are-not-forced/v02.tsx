/** @studio-id 5nekd4tbart0xczc */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Great ideas are not forced, they emerge: Most stay small. One comes up, and you couldn't have said which.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={32} rest={1} />;
}
