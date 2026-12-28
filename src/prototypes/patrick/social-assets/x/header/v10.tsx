/** @studio-id gtd596zmn32rms9h */
import { defineVisual } from '@module/visuals';
import { Line } from '../../_components/Line';

// The line his homepage opens with.
export const visual = defineVisual({ format: 'x-header' });

export default function Version() {
  return <Line format={visual.format} />;
}
