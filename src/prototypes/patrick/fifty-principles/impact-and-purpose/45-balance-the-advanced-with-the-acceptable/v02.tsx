/** @studio-id ftwch34xxmh6am99 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Balance the advanced with the acceptable: Three corners you know, and one you don't.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={45} rest={1} />;
}
