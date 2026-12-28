/** @studio-id apa9b73sdazjzt79 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Design for serendipity: You set the pegs. Where it lands is luck.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={26} rest={1} />;
}
