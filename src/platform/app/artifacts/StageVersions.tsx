// The versions of the work on a stage, the same wherever something has them: the one showing, by its name beside the page's
// title, opens the list of all of them, newest first. One is current, and each can say why it was made. The list stays open
// while someone looks through it, and nothing in it is drawn until it's opened.
import { useState, type ReactNode } from 'react';
import { Popover } from '@base-ui/react/popover';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, CheckmarkCircle02Icon, Globe02Icon, ViewIcon } from '@hugeicons/core-free-icons';
import { cn } from '#studio/runtime';
import { ActionMenu, type MenuAction } from '@/platform/app/items/ActionMenu';

export type StageVersion = {
  id: string;
  /** Such as v03. */
  name: string;
  /** Why it was made, in a sentence. */
  note?: string;
  /** It's the one that stands for the work. */
  current: boolean;
  /** Where it's in use. */
  live?: string;
};

// The one showing is in sight when the list opens, however long the list is.
const inView = (row: HTMLLIElement | null) => row?.scrollIntoView({ block: 'nearest' });

export function StageVersions<V extends StageVersion>({
  versions,
  showing,
  onShow,
  onMakeCurrent,
  picture,
  mark,
  actions,
}: {
  /** Oldest first. */
  versions: readonly V[];
  /** The one on the stage. */
  showing: V;
  onShow: (version: V) => void;
  /** Left out for someone who can't change the work. */
  onMakeCurrent?: (version: V) => void;
  /** A small picture of one, for work that can be told apart by it. */
  picture?: (version: V) => ReactNode;
  /** What else its row says of it, after its name. */
  mark?: (version: V) => ReactNode;
  /** What else its menu offers. `close` puts the list away, for one that changes what's on the stage beneath it. */
  actions?: (version: V, close: () => void) => (MenuAction | false | null | undefined)[][];
}) {
  // Its pictures stay once they're drawn, so opening it again shows them at once.
  const [opened, setOpened] = useState(false);
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root
      open={open}
      onOpenChange={next => {
        setOpen(next);
        if (next) setOpened(true);
      }}
    >
      <Popover.Trigger
        aria-label={`Versions, showing ${showing.name}${showing.current ? ', the current one' : ''}`}
        className='flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs tabular-nums outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-muted'
      >
        <span className='font-medium text-foreground'>{showing.name}</span>
        {showing.current && <span className='text-muted-foreground max-sm:hidden'>Current</span>}
        <HugeiconsIcon icon={ArrowDown01Icon} size={12} className='text-muted-foreground' />
      </Popover.Trigger>
      <Popover.Portal keepMounted={opened}>
        <Popover.Positioner align='start' sideOffset={6} collisionPadding={12} className='isolate z-50'>
          <Popover.Popup
            aria-label='Versions'
            data-stage-versions=''
            className='flex max-h-[min(560px,var(--available-height))] w-[min(380px,calc(100vw-24px))] origin-(--transform-origin) flex-col overflow-hidden rounded-xl surface-overlay outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none'
          >
            <ol className='flex min-h-0 flex-col gap-0.5 overflow-y-auto p-1 [scrollbar-width:thin]'>
              {[...versions].reverse().map(version => {
                const on = version.id === showing.id;
                return (
                  <li
                    key={version.id}
                    ref={on ? inView : undefined}
                    className={cn(
                      'group/card-wrap flex items-start gap-1 rounded-lg pr-1 transition-colors',
                      on ? 'bg-muted' : 'hover:bg-muted/50',
                    )}
                  >
                    <button
                      type='button'
                      aria-current={on ? 'true' : undefined}
                      onClick={() => onShow(version)}
                      className='flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    >
                      {picture?.(version)}
                      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                        <span className='flex h-5 items-center gap-2 text-xs text-muted-foreground'>
                          <span className='font-medium text-foreground tabular-nums'>{version.name}</span>
                          {version.current && 'Current'}
                          {version.live && (
                            <span title={`Live on ${version.live}`} className='flex items-center gap-1'>
                              <HugeiconsIcon icon={Globe02Icon} size={12} />
                              Live
                            </span>
                          )}
                          {mark?.(version)}
                        </span>
                        {version.note && (
                          <span className='text-xs leading-relaxed text-pretty text-muted-foreground'>
                            {version.note}
                          </span>
                        )}
                      </span>
                    </button>
                    <div className='pt-1'>
                      <ActionMenu
                        label={`Actions for ${version.name}`}
                        placement='row'
                        groups={[
                          [
                            !on && { label: 'Open', icon: ViewIcon, onSelect: () => onShow(version) },
                            !version.current &&
                              onMakeCurrent && {
                                label: 'Make current',
                                icon: CheckmarkCircle02Icon,
                                onSelect: () => onMakeCurrent(version),
                              },
                          ],
                          ...(actions?.(version, () => setOpen(false)) ?? []),
                        ]}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
