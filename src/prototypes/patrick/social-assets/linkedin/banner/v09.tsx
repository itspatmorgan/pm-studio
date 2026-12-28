/** @studio-id 0xnqgf32mx6ajf0x */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// Plan to wings with the first round's open pair (v01), turned clockwise to fly to the upper right, and feathers filling in behind it.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.openWings} />;
}
