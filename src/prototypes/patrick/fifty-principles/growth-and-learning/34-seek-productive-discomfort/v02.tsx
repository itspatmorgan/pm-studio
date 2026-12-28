/** @studio-id vabmqjejsey1j0ze */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Seek productive discomfort: What you can do now, and one step outside it.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={34} rest={1} />;
}
