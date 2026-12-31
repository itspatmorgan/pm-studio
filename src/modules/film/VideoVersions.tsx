// A video's versions. The timeline has the bottom of the page, so they're in a list that opens from the name of the one showing,
// beside the title: newest first, each with why it was made. The list stays open while someone looks through it.
import { Popover } from '@base-ui/react/popover';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { cn } from '#studio/runtime';
import { Unsaved } from '#studio/ui';
import type { VideoVersion } from './video.ts';

/** The one showing is in sight when the list opens, however long the list is. */
const inView = (row: HTMLLIElement | null) => row?.scrollIntoView({ block: 'nearest' });

export function VideoVersions({ versions, showing, current, trying, onShow }: { /** Oldest first. */ versions: VideoVersion[]; showing: string; current?: string; /** Those with changes that aren't saved. */ trying: string[]; onShow(name: string): void }) {
  const standing = ({ name, finished }: VideoVersion) => (name === current ? 'Current' : finished === false ? 'Not finished' : undefined);
  const shown = standing(versions.find(({ name }) => name === showing)!);
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Versions, showing ${showing}${shown ? `, ${shown.toLowerCase()}` : ''}`}
        className='flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs tabular-nums outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-muted'
      >
        <span className='font-medium text-foreground'>{showing}</span>
        {trying.includes(showing) && <Unsaved />}
        {shown && <span className='text-muted-foreground max-sm:hidden'>{shown}</span>}
        <HugeiconsIcon icon={ArrowDown01Icon} size={12} className='text-muted-foreground' />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align='start' sideOffset={6} collisionPadding={12} className='isolate z-50'>
          <Popover.Popup
            aria-label='Versions'
            className='flex max-h-[min(560px,var(--available-height))] w-[min(360px,calc(100vw-24px))] origin-(--transform-origin) flex-col overflow-hidden rounded-xl surface-overlay outline-none duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none'
          >
            <ol className='flex min-h-0 flex-col gap-0.5 overflow-y-auto p-1 [scrollbar-width:thin]'>
              {versions.toReversed().map(version => {
                const { name, note } = version;
                const on = name === showing;
                return (
                  <li key={name} ref={on ? inView : undefined}>
                    <button
                      type='button'
                      aria-current={on ? 'true' : undefined}
                      onClick={() => onShow(name)}
                      className={cn('flex w-full flex-col gap-0.5 rounded-lg p-2 text-left text-xs text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring', on ? 'bg-muted' : 'hover:bg-muted/50')}
                    >
                      <span className='flex h-5 items-center gap-2'>
                        <span className='font-medium text-foreground tabular-nums'>{name}</span>
                        {trying.includes(name) && <Unsaved />}
                        {standing(version)}
                      </span>
                      {note && <span className='leading-relaxed text-pretty'>{note}</span>}
                    </button>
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
