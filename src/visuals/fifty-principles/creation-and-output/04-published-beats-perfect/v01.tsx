/** @studio-id 7pf4ca92540kvq29 */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Published beats perfect: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={4} />;
}
