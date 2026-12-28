/** @studio-id 80hc37c92kk0357v */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The ribbon of v18, whose lines draw his mark.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ribbonEngraved} />;
}
