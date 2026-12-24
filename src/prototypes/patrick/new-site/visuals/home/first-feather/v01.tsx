/** @studio-id 0wpbcv1keg86yvjk */
import { defineVisual } from '@module/visuals';
import { DividingField } from '@/systems/uads/components/dividing-field';
import { Frame as Box } from '@/systems/uads/components/figure';
import { Sheet } from '../../_components/Sheet';

// How the home page opened before the first feather (v04), kept for reference: large cells that have divided about halfway.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Subdivision, no. 31">
      <Box className="h-[480px]"><DividingField fill at={0.55} /></Box>
    </Sheet>
  );
}
