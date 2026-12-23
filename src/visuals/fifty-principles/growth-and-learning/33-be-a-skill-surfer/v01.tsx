/** @studio-id 7p0w9487s9vfa44p */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be a skill surfer: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={33} />;
}
