// What can be done with what's selected on a page: how much is, clearing it, and its actions. It floats at the foot of a
// PageScroll that's a column, after the content.
import type { ReactNode } from 'react';
import { Button } from '@/platform/systems/studio/components/button';

export function SelectionBar({
  label,
  children,
  onClear,
  actions,
}: {
  /** What's selected, read out for the bar: "Selected artifacts". */
  label: string;
  /** How much is: "3 selected". */
  children: ReactNode;
  onClear(): void;
  /** Its buttons: `ghost`, `sm`. */
  actions: ReactNode;
}) {
  return (
    <div className='pointer-events-none sticky bottom-4 z-20 flex justify-center px-6'>
      <div
        role='group'
        aria-label={label}
        className='pointer-events-auto flex items-center gap-1.5 rounded-xl surface-overlay py-1.5 pr-1.5 pl-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-150 motion-reduce:animate-none'
      >
        <span role='status' className='mr-1 text-sm whitespace-nowrap text-foreground tabular-nums'>
          {children}
        </span>
        <Button variant='ghost' size='sm' onClick={onClear}>
          Clear
        </Button>
        <span className='mx-1 h-5 w-px bg-border' aria-hidden />
        {actions}
      </div>
    </div>
  );
}
