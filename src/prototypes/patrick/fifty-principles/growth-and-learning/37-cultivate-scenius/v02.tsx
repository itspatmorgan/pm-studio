/** @studio-id 02rq4hmgzdgv2yfb */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Cultivate scenius: Many small ones, and the big thing they make.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={37} rest={1} />;
}
