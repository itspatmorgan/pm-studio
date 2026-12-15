import { Switch as Base } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';
import { cn } from '../../libraries/class-names';

// From md.comp.switch: a 52 by 32px track, and a handle that grows from 16 to 24px when on and 28px when pressed.
/** Turns one thing on or off, right away. Put it in a <label> with its text. */
export function Switch({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return (
    <Base.Root
      className={cn(
        'group inline-flex h-8 w-[52px] shrink-0 cursor-pointer items-center rounded-full border-2 border-outline bg-surface-container-highest outline-offset-2 transition-colors focus-visible:outline-3 focus-visible:outline-secondary data-checked:border-primary data-checked:bg-primary data-disabled:pointer-events-none data-disabled:opacity-38',
        className as string,
      )}
      {...props}
    >
      <Base.Thumb className="grid size-7 place-items-center transition-transform duration-(--duration-spatial-fast) ease-spatial-fast data-checked:translate-x-5">
        <span className="size-4 rounded-full bg-outline transition-[width,height,background-color] duration-(--duration-spatial-fast) ease-spatial-fast group-hover:bg-on-surface-variant group-data-checked:size-6 group-data-checked:bg-on-primary group-active:size-7!" />
      </Base.Thumb>
    </Base.Root>
  );
}
