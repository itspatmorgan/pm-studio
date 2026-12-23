/** @studio-id 2gmq7280dj0wes23 */
import { defineVisual } from '@module/visuals';
import { PixelField } from '@/systems/uads/components/pixel-field';
import { Sheet } from '../../_components/Sheet';

// As the home page has it: the letter repeated, and the dots and the word to change.
export const visual = defineVisual({ format: 'figure', type: 'live-graphic', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="mx-auto w-[772px]"><PixelField /></div>
    </Sheet>
  );
}
