/** @studio-id sz8t84q2kmagcsrq */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The thread Design Studio’s page ends on, at night.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.thread} />;
}
