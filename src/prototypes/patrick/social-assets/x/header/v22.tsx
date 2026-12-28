/** @studio-id 2m3def5v8n32b5a3 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The ribbon of v18, at night.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ribbonAtNight} />;
}
