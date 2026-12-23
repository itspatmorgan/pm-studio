/** @studio-id j0f80sjhfwcx9k9r */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Design for serendipity: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={26} />;
}
