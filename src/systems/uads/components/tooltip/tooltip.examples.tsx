import type { ReactNode } from 'react';
import { usePortalContainer } from '#studio/runtime';
import { UadsProvider } from '../provider';
import { listed, nameLink } from '../type';
import { Note, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

// Popups attach inside the documentation page's theme, as Studio passes them to a prototype.
const InStudio = ({ children }: { children: ReactNode }) => <UadsProvider portal={usePortalContainer()}>{children}</UadsProvider>;

export const Label = () => (
  <InStudio>
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className="border border-(--line) px-4 py-2 text-[14px]">Point here</TooltipTrigger>
        <TooltipContent>Be prolific. Quantity is the path to quality.</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </InStudio>
);

export const Card = () => (
  <InStudio>
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger className={`${listed} ${nameLink}`}>Rua dos Azulejos</TooltipTrigger>
        <TooltipContent card side="right" className="w-[280px]">
          <Note>An interactive street in Lisbon that I designed and built. It keeps the real city’s hours.</Note>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </InStudio>
);
