/** @studio-id rw1js6sm2516qat5 */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The mark of v19, whose pixels go from solid to loose lines.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.markComingLoose} />;
}
