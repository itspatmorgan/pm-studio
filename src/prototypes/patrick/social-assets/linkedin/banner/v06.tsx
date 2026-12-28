/** @studio-id cee9q86x3dcdvxew */
import { defineVisual } from '@module/visuals';
import { Banner } from '../../_components/Banner';
import { banners } from '../../_components/banners';

// Feathers laid in order, beginning with the smallest, until the row is a wing opening.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Banner format={visual.format} {...banners.inOrder} />;
}
