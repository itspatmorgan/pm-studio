/** @studio-id ar6s1ybmj57pasrp */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// One feather, close, on sand: the one Home opens with, each barb hatched as the cell it was.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.featherOnSand} />;
}
