/** @studio-id cfsn6x9ezezsqxxw */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// One feather, close, on sand: the one Home opens with, each barb hatched as the cell it was.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.featherOnSand} />;
}
