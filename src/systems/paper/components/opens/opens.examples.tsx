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
