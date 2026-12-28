/** @studio-id wgbj27gg4d638cng */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The crossfade of v16, into feathers that lie over each other as plumage.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.crossfadeToPlumage} />;
}
