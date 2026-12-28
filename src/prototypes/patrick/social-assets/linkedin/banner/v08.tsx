/** @studio-id 562kyc9f71srkt2p */
import { defineVisual } from '@module/visuals';
import { Plates } from '../../_components/Plates';

// The essays' own art, as a wall of plates.
export const visual = defineVisual({ format: 'linkedin-banner' });

export default function Version() {
  return <Plates format={visual.format} />;
}
