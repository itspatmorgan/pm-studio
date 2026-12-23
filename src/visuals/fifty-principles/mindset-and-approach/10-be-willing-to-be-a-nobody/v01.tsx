/** @studio-id 3e35xkj9gca79h4s */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Be willing to be a nobody: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={10} />;
}
