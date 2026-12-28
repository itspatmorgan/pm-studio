/** @studio-id 3yshasap7xrham6y */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Improvise, processize, productize: A scribble, then a loop, then a thing. All one size.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={43} rest={1} />;
}
