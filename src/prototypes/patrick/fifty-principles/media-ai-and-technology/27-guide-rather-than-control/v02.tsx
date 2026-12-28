/** @studio-id 4zd0e4tex8mnkdgz */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Guide rather than control: Firm banks, and a line free to wander between them.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={27} rest={1} />;
}
