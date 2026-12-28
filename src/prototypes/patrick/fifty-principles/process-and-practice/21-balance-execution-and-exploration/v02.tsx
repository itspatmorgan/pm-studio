/** @studio-id w3hm77jq6nd2nh3a */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Balance execution and exploration: One line, with a detour exactly as long as the road.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={21} rest={1} />;
}
