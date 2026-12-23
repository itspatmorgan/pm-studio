/** @studio-id v7r3qh9cwwnztt4v */
import { defineVisual } from '@module/visuals';
import { Plate } from '../../_components/Plate';

// Ideas need air to breathe: the drawing the site has.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return <Plate format={visual.format} number={5} />;
}
