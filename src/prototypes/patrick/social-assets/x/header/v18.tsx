/** @studio-id 5hf61ragdcz0jx22 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// One set of lines that starts ruled and gathers into a ribbon.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ruledToRibbon} />;
}
