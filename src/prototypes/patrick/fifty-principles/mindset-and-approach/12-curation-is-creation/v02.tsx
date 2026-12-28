/** @studio-id h17v5wgxjw16k1v2 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Curation is creation: Five are taken from the field and put in order. Their places stay empty.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={12} rest={1} />;
}
