/** @studio-id 3j9fbfntv4ypdp9z */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Aim for “best in the world, bar none”: Everyone stops at the bar. One doesn't.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={46} rest={1} />;
}
