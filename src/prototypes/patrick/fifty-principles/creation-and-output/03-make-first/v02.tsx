/** @studio-id rcf88t8pc981ah6a */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Make first, understand later: The thing stands, solid, and only then is it measured.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={3} rest={1} />;
}
