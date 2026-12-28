/** @studio-id g0scsx4jm2adjpc3 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be prolific. Quantity is the path to quality: Closed loops, a little rounder each time, until one is right.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={1} rest={1} />;
}
