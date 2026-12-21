import { Detail, Details } from '../figure';
import { InLockup, InRail, InTab } from './in-use';
import { PixelField } from './pixel-field';

export const EightWays = () => <div className="w-full max-w-[773px]"><PixelField /></div>;

export const InUse = () => (
  <div className="w-full max-w-[773px]">
    <Details>
      <Detail name="In a browser’s tab"><InTab /></Detail>
      <Detail name="Beside my name"><InLockup /></Detail>
      <Detail name="As a sidebar’s control"><InRail /></Detail>
    </Details>
  </div>
);
