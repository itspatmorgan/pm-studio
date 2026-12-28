/** @studio-id zmkeghsrr47zt7bv */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Design an environment where willpower doesn’t matter: The slope does the work.
export const visual = defineVisual({ format: 'figure', type: 'illustration', status: 'selected', live: 'itspatmorgan.com/principles' });

export default function Version() {
  return <Plate format={visual.format} number={22} rest={1} />;
}
