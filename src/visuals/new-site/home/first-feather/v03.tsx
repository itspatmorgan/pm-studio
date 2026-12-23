/** @studio-id jdawa6bs40g5epgf */
import { defineVisual } from '@module/visuals';
import { DividingField } from '@/systems/uads/components/dividing-field';
import { Frame as Box } from '@/systems/uads/components/figure';
import { patrick, Portrait } from '@/systems/uads/components/portrait';
import { Sheet } from '../../_components/Sheet';

// The portrait takes a place in the drawing, so the opening is one picture rather than two.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Subdivision, no. 118, with Patrick">
      <Box className="flex h-[480px]">
        <div className="-mr-4 min-w-0 flex-1"><DividingField fill at={0.8} seed={118} /></div>
        <div className="relative my-auto mr-[22px] size-[434px] shrink-0 overflow-hidden border border-(--pen) bg-(--stock) text-(--on-stock) dark:bg-background dark:text-(--pen)"><Portrait src={patrick} alt="Patrick Morgan" className="size-full" /></div>
      </Box>
    </Sheet>
  );
}
