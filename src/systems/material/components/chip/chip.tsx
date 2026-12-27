import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../libraries/class-names';
import { Icon } from '../icon';

interface ChipProps extends Omit<ComponentProps<'button'>, 'aria-pressed'> {
  selected: boolean;
  children: ReactNode;
}

// From md.comp.filter-chip: 32px tall with small corners, an outline until it's selected, and an 18px check once it is.
/** Material's filter chip: one of a few answers, on or off. */
export function Chip({ selected, className, children, type = 'button', ...props }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'state-layer inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-sm border px-4 text-label-large whitespace-nowrap disabled:pointer-events-none disabled:opacity-38',
        selected
          ? 'border-transparent bg-secondary-container pl-2 text-on-secondary-container'
          : 'border-outline-variant text-on-surface-variant',
        className,
      )}
      {...props}
    >
      {selected && <Icon name="check" size={18} />}
      {children}
    </button>
  );
}
