/** @studio-id apgjrry6fapmxxy9 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Step out before you’re ready: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={36} />;
}
