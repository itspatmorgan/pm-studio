/** @studio-id nk22zg0c9tgnz9gb */
import { defineVisual } from '@module/visuals';
import { Frame as Box } from '@/systems/uads/components/figure';
import { inks } from '@/systems/uads/components/ink';
import { PatternArt } from '@/systems/uads/components/pattern-engine';
import { Sheet } from '../../_components/Sheet';

// One drawing the width of the page, for when the engine is the whole story.
export const visual = defineVisual({ format: 'figure-wide', type: 'interactive-graphic' });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="Ridgelines, no. 801">
      <Box className="h-[480px] overflow-hidden"><PatternArt visual={{ pattern: 'ridgelines', seed: 801 }} colors={inks} fps={30} pointer={false} /></Box>
    </Sheet>
  );
}
