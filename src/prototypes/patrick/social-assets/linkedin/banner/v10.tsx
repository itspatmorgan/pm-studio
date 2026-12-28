/** @studio-id facyr5fdch1qdtv2 */
import { defineVisual } from '@module/visuals';
import { Line } from '../../_components/Line';

// The line his homepage opens with.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Line format={visual.format} />;
}
