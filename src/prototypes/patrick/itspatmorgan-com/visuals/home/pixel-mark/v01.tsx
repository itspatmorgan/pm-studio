/** @studio-id 2gmq7280dj0wes23 */
import { defineVisual } from '@module/visuals';
import { PixelField } from '../../_components/pixel-mark-v01/pixel-field';
import { Sheet } from '../../_components/Sheet';

// His letter by itself, drawn eight ways.
export const visual = defineVisual({ format: 'figure', type: 'interactive-graphic', live: 'itspatmorgan.com' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto w-[772px]"><PixelField /></div>
    </Sheet>
  );
}
