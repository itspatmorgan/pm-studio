import type { ReactNode } from 'react';
import { usePortalContainer } from '#studio/runtime';
import { UadsProvider } from '../provider';
import { Detail } from '../figure';
import { House } from '../street';
import { Opens } from './';

// Popups attach inside the documentation page's theme, as Studio passes them to a prototype.
const InStudio = ({ children }: { children: ReactNode }) => <UadsProvider portal={usePortalContainer()}>{children}</UadsProvider>;

export const FromAFigure = () => (
  <InStudio>
    <div className="w-64">
      <Detail name="Each house is six layers">
        <Opens name="The street, taken apart" src={() => 'about:blank'} href="https://studio.itspatmorgan.com"><House /></Opens>
      </Detail>
    </div>
  </InStudio>
);

export const FromACorner = () => (
  <InStudio>
    <div className="relative h-48 w-72 border border-(--line)">
      <Opens name="Pattern Engine" label="Open the workbench" src={() => 'about:blank'} href="https://studio.itspatmorgan.com" />
    </div>
  </InStudio>
);
