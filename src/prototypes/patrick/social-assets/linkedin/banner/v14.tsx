/** @studio-id dr2we7p2pq33jzkd */
import { defineVisual } from '@module/visuals';
import { SheetOfHatches } from '../../_components/SheetOfHatches';

// The site’s textures as one ruled sheet.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <SheetOfHatches format={visual.format} />;
}
