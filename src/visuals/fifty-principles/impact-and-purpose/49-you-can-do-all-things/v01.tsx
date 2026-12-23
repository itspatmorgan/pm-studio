/** @studio-id qeqm8qr1dstgx9kq */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// You can do all things, but not at once: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={49} />;
}
