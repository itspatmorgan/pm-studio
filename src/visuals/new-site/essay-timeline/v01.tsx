/** @studio-id bg127a24gzmye5xn */
import { defineVisual } from '@module/visuals';
import { EssayTimeline } from '@/systems/paper/components/essay-timeline';
import { Sheet } from '../_components/Sheet';

// As the home page has it: a line for every essay, with a few to begin with set taller.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <EssayTimeline lit={3} picks={[3, 6, 8]} />
    </Sheet>
  );
}
