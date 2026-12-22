import { Checkbox as Base } from '@base-ui/react/checkbox';
import type { ComponentProps } from 'react';
import { cn } from '../../libraries/class-names';
import { Icon } from '../icon';

// From md.comp.checkbox: an 18px box with a 2px outline and corners, in a 40px target.
/** Picks one thing in a list. Put it in a <label> with its text. */
export function Checkbox({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return (
    <Base.Root
      className={cn(
        'state-layer group inline-grid size-10 shrink-0 cursor-pointer place-items-center rounded-full text-on-surface data-checked:text-primary data-disabled:pointer-events-none data-disabled:opacity-38',
        className as string,
      )}
      {...props}
    >
      <span className="flex size-[18px] items-center justify-center rounded-[2px] border-2 border-on-surface-variant text-on-primary transition-colors group-hover:border-on-surface group-focus-visible:border-on-surface group-data-checked:border-primary group-data-checked:bg-primary">
        {/* The check is as big as the box, so it runs over the outline, evenly on every side. */}
        <Base.Indicator className="flex shrink-0">
          <Icon name="check" size={20} className="scale-90" />
        </Base.Indicator>
      </span>
    </Base.Root>
  );
}
