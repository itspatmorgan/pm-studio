/** @studio-id rqty32kswnzg559f */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The crossfade of v16, into feathers that lie over each other as plumage.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.crossfadeToPlumage} />;
}
