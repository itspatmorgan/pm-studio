/** @studio-id se46h9zvp1p65tjx */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// The ribbon of v18, signed with his mark.
export const visual = defineVisual({ format: 'linkedin-banner', status: 'selected' });

export default function Version() {
  return <Banner format={visual.format} {...banners.ribbonSigned} />;
}
