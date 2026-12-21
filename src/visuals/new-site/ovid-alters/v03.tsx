/** @studio-id 29bz39h0sv7dmcby */
import { defineVisual } from '@module/visuals';
import { Alters } from '@/systems/paper/components/ovid';
import { Sheet } from '../_components/Sheet';

// The line on About: a feather taken apart into a ruled sheet as the page passes, held at 1.
export const visual = defineVisual({ format: 'figure-wide', type: 'live-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="He sets his mind to unknown arts, and alters nature">
      <Alters at={1} />
    </Sheet>
  );
}
