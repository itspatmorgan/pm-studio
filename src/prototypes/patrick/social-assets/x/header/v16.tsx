/** @studio-id mvv2w0z3vwqkmdsd */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// A plan crossing over into drifting feathers, each a whole texture that fades through the other.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.crossfade} />;
}
