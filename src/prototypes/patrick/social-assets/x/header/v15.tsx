/** @studio-id syrtv2yp7shazjf1 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// From v01, without the wings: a plan coming loose into feathers that drift on and off the strip.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.planToFeathers} />;
}
