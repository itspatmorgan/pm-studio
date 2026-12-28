/** @studio-id 9gde4998ze64pqzk */
import { defineVisual } from '@module/visuals';
import { RealWork } from '../../_components/RealWork';

// The site, Design Studio and the newsletter, side by side.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <RealWork format={visual.format} />;
}
