/** @studio-id 4t3szcyccxf2ydw2 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Learn through making: What's read fades. What's made stays.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={35} rest={1} />;
}
