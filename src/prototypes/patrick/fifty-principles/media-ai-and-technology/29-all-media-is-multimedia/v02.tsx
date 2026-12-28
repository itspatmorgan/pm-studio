/** @studio-id 3ry5rwabtyhyd4rk */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// All media is multimedia: One circle, said four ways.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={29} rest={1} />;
}
