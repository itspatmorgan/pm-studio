/** @studio-id 9nj8wpn9n70h1sqe */
import { defineVisual } from '@module/visuals';
import { SheetOfHatches } from '../../_components/SheetOfHatches';

// The site’s textures as one ruled sheet.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <SheetOfHatches format={visual.format} />;
}
