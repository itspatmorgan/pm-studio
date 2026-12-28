/** @studio-id z2ay21cb17yyqcy6 */
import { defineVisual } from '@module/visuals';
import { Plates } from '../../_components/Plates';

// The essays' own art, as a wall of plates.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Plates format={visual.format} />;
}
