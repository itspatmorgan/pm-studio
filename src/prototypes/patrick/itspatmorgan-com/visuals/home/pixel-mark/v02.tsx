/** @studio-id p4xk71mwq8ze3v0d */
import { defineVisual } from '@module/visuals';
import { PixelField } from '@/systems/uads/components/pixel-field';
import { Sheet } from '../../_components/Sheet';

// His mark and Design Studio's in pairs, in ink, tile, contours and relief, each turning into the other.
export const visual = defineVisual({ format: 'figure', type: 'interactive-graphic', status: 'selected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto w-[772px]"><PixelField /></div>
    </Sheet>
  );
}
