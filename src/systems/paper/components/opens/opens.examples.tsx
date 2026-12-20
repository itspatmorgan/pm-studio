import { Detail } from '../figure';
import { House } from '../street';
import { Opens } from '.';

export const FromAFigure = () => (
  <div className="w-64">
    <Detail name="Each house is six layers">
      <Opens name="The street, taken apart" src={() => 'about:blank'} href="https://studio.itspatmorgan.com"><House /></Opens>
    </Detail>
  </div>
);

export const FromACorner = () => (
  <div className="relative h-48 w-72 border border-foreground/20">
    <Opens name="Pattern Engine" label="Open the workbench" src={() => 'about:blank'} href="https://studio.itspatmorgan.com" />
  </div>
);
