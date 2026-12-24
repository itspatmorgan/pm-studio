/** @studio-id c20hs008pwpeh2nj */
import { defineVisual } from '@module/visuals';
import { Alters } from '@/systems/uads/components/ovid';
import { Sheet } from '../../../_components/Sheet';

// The line on About: a feather taken apart into a ruled sheet as the page passes. It plays on the stage; its card holds the start.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="He sets his mind to unknown arts, and makes nature new">
      <Alters />
    </Sheet>
  );
}
