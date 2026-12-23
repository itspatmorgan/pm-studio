/** @studio-id he2155f07ycsq1e0 */
import { defineVisual } from '@module/visuals';
import { DividingField } from '@/systems/uads/components/dividing-field';
import { Frame as Box } from '@/systems/uads/components/figure';
import { Sheet } from '../../_components/Sheet';

// The three moments it passes through, side by side, for a page that can’t be scrolled past.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Subdivision, no. 31, as it divides">
      <div className="grid grid-cols-[1fr_2.1fr] gap-5">
        <div className="grid gap-5">
          {[0, 0.35].map(at => <Box key={at} className="h-[180px]"><DividingField fill at={at} /></Box>)}
        </div>
        <Box className="h-[380px]"><DividingField fill at={1} /></Box>
      </div>
    </Sheet>
  );
}
