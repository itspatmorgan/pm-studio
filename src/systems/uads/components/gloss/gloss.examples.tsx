import type { ReactNode } from 'react';
import { usePortalContainer } from '#studio/runtime';
import { UadsProvider } from '../provider';
import { Gloss, Small } from './gloss';

// Popups attach inside the documentation page's theme, as Studio passes them to a prototype.
const InStudio = ({ children }: { children: ReactNode }) => <UadsProvider portal={usePortalContainer()}>{children}</UadsProvider>;

export const InASentence = () => (
  <InStudio>
    <p className="max-w-[34rem] font-serif text-[1.1875rem] leading-[1.6]">
      I grew up in a <Gloss on="small town in central Pennsylvania">Hollidaysburg. Yes, it’s real.</Gloss>, singing in choirs and doing musicals.
    </p>
  </InStudio>
);

export const WithSmallPrint = () => (
  <InStudio>
    <p className="max-w-[34rem] font-serif text-[1.1875rem] leading-[1.6]">
      And I write about all of it in{' '}
      <Gloss on="Unknown Arts">
        More than 7,800 people read it, and there are over 200 articles.
        <Small>The newsletter</Small>
      </Gloss>
      .
    </p>
  </InStudio>
);
