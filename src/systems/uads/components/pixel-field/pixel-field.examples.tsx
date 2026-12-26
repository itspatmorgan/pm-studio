import { Detail, Details } from '../figure';
import { InLockup, InRail, InBraille } from './in-use';
import { holds, PATRICK, STUDIO, withHeld } from './parts';
import { PixelField } from './pixel-field';
import { PixelLetter } from './pixel-letter';

export const TwoLogos = () => <div className="w-full max-w-[773px]"><PixelField /></div>;

export const InUse = () => (
  <div className="w-full max-w-[773px]">
    <Details>
      <Detail name="Two letters in braille"><InBraille /></Detail>
      <Detail name="Beside their names"><InLockup /></Detail>
      <Detail name="As a sidebar’s control"><InRail /></Detail>
    </Details>
  </div>
);

/** His, Design Studio’s, and a K with each thing its empty place can hold. */
export const TheRule = () => (
  <div className="flex flex-wrap items-center gap-8">
    {[PATRICK, STUDIO, ...holds.map(h => withHeld('k', h))].map(m => <PixelLetter key={m.letter + m.held} mark={m} rows={3} className="h-16" />)}
  </div>
);
