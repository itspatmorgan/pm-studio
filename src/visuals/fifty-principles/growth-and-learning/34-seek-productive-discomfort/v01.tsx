/** @studio-id hdjzexvgw4ckpjfg */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Seek productive discomfort: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={34} />;
}
