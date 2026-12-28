/** @studio-id srzm5mfb8jtah74c */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Published beats perfect: The perfect one is still in its box. The rough one got out.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={4} rest={1} />;
}
