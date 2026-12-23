/** @studio-id 9pb3q4h1925cmd23 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Rejection reveals new paths: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={39} />;
}
