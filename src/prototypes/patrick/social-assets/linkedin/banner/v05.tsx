/** @studio-id 8tyxk51n4z60sqyj */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// Plan to wings again (from v01), with everything moving right: the feathers fly quill first, into a pair of wings already flying on.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.wingsToTheRight} />;
}
