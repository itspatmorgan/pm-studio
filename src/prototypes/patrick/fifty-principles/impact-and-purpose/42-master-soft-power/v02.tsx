/** @studio-id 7b4m8j57xcrd1tth */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Master soft power: Nothing is pushed, and everything turns to it.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={42} rest={1} />;
}
