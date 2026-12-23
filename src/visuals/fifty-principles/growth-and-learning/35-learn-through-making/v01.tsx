/** @studio-id 8k681xg1f79ch42p */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Learn through making: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={35} />;
}
