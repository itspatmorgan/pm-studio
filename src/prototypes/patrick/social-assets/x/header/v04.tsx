/** @studio-id z4x8z6gwwg5qqav9 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// Two in flight over the sea at night, one leading the other, where About ends.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.flight} />;
}
