/** @studio-id qq2wbcx55n220npe */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Design an environment where willpower doesn’t matter: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={22} />;
}
