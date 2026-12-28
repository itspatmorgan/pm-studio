/** @studio-id n84d4cbq89e01s6b */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// A plan comes loose, its cells become feathers, and the feathers a pair of wings. On paper, as the site is.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.planOnPaper} />;
}
