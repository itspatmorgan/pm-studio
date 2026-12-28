/** @studio-id rnrp6tghmrj9tpeq */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// His name, Design Studio and Unknown Arts in the pixels both marks are made of.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.braille} />;
}
