/** @studio-id 1geq129pq4z555n2 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The ribbon of v18, on sand.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ribbonOnSand} />;
}
