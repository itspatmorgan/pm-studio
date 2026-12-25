/** @studio-id 2yktx604ngykx34f */
import { defineVisual } from '@module/visuals';
import { Detail } from '@/systems/uads/components/figure';
import { House, Wall } from '@/systems/uads/components/street';
import { Sheet } from '../../_components/Sheet';

// How it’s made, in place of the street: a house in its layers, and the tiles on its wall.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto grid w-[1000px] grid-cols-2 gap-8">
        <Detail name="Each house is six layers"><House /></Detail>
        <Detail name="Seven traditions of tile"><Wall /></Detail>
      </div>
    </Sheet>
  );
}
