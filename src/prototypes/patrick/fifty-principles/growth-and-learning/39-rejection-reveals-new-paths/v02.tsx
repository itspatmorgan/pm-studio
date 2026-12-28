/** @studio-id 58fsqx99j99vjhxw */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Rejection reveals new paths: Shut. So, round it, two ways.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={39} rest={1} />;
}
