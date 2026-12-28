/** @studio-id 2z5jz4xk373hy0gr */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// A plan whose lines run on past its edge, loosen, and rise into open country.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Banner format={visual.format} {...banners.planToLines} />;
}
