/** @studio-id 9vq9khdz30nw2cvh */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The ribbon of v18, on sand.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ribbonOnSand} />;
}
