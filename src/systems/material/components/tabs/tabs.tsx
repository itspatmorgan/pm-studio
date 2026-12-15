import { Tabs as Base } from '@base-ui/react/tabs';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../../libraries/class-names';

/** Holds the tabs and their panels. Set `value` and `onValueChange` to control which is open. */
export function Tabs({ className, ...props }: ComponentProps<typeof Base.Root>) {
  return <Base.Root className={cn('flex flex-col', className as string)} {...props} />;
}

/** The row of tabs, sharing the width equally. */
export function TabList({ className, ...props }: ComponentProps<typeof Base.List>) {
  return (
    <Base.List
      className={cn('flex shrink-0 border-b border-outline-variant', className as string)}
      {...props}
    />
  );
}

interface TabProps extends Omit<ComponentProps<typeof Base.Tab>, 'children'> {
  /** An Icon above the label, or any 24px picture. */
  icon?: ReactNode;
  children: ReactNode;
}

/** One tab: 48px tall, or 64px with an icon. */
export function Tab({ icon, className, children, ...props }: TabProps) {
  return (
    <Base.Tab
      className={cn(
        'state-layer group flex flex-1 cursor-pointer flex-col items-center justify-end gap-0.5 px-4 text-title-small text-on-surface-variant -outline-offset-3 hover:text-on-surface data-active:text-primary',
        icon ? 'h-16' : 'h-12',
        className as string,
      )}
      {...props}
    >
      {icon}
      <span className={cn('relative', icon ? 'pb-2' : 'pb-3.5')}>
        {children}
        <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-[3px] bg-primary opacity-0 transition-opacity group-data-active:opacity-100" />
      </span>
    </Base.Tab>
  );
}

/** What a tab shows. */
export const TabPanel = Base.Panel;
