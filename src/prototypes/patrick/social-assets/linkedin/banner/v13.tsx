/** @studio-id h49er7b9anwtqwy7 */
import { defineVisual } from '@module/visuals';
import { RealWork } from '../../_components/RealWork';

// The site, Design Studio and the newsletter, side by side.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <RealWork format={visual.format} />;
}
