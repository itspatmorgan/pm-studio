// The ⌘K palette's dialog, and the same search in place for the front page (InlineSearch). It loads shortly after the app
// starts (CommandPalette.tsx), so cmdk isn't in the main bundle.
import { Fragment, useContext, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Command as CommandPrimitive } from 'cmdk';
import { HugeiconsIcon } from '@hugeicons/react';
import { Search01Icon } from '@hugeicons/core-free-icons';
import { cn } from '#studio/runtime';
import { getRouteApi, useMatches, useMatchRoute, useNavigate, type NavigateOptions } from '@tanstack/react-router';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/platform/systems/studio/components/command';
import type { PaletteContext } from '@/platform/app/modules';
import { extensions, installedModules } from '@/platform/app/extensions';
import type { Artifact, Prototype } from '@/platform/app/data/types';
import { ColorModeContext, usePhone, type ColorPreference } from '@/platform/app/shell/appPrefs';

// Appearance: Studio follows the device unless you pick light or dark here.
const APPEARANCE: { preference: ColorPreference; label: string; keywords: string }[] = [
  { preference: 'system', label: 'Match device appearance', keywords: 'system automatic' },
  { preference: 'light', label: 'Light mode', keywords: 'bright' },
  { preference: 'dark', label: 'Dark mode', keywords: 'night' },
];

const rootApi = getRouteApi('__root__');

// What the palette lists, for whichever surface shows it: the places, then each module's groups.
// close shuts that surface without going anywhere (an Appearance choice).
function usePaletteContext(
  go: (to: NavigateOptions) => void,
  close: () => void,
): PaletteContext & { onHome: boolean; close: () => void } {
  const manifest = rootApi.useLoaderData();
  const matchRoute = useMatchRoute();
  // What's open is what the routes loaded (router.tsx), so the palette never resolves an address itself.
  const loaded = useMatches().map(
    match => match.loaderData as { proto?: Prototype; artifactId?: string; artifactPath?: string } | undefined,
  );
  const openProto = loaded.find(data => data?.proto)?.proto;
  const current =
    openProto &&
    (manifest.prototypes.find(p => p.contributorKey === openProto.contributorKey && p.id === openProto.id) as
      | Prototype
      | undefined);
  const openItem = loaded.find(data => data?.artifactPath);
  const isOpen = (item: Artifact) =>
    openItem?.artifactId ? item.studioId === openItem.artifactId : item.path === openItem?.artifactPath;
  const onHome = Boolean(matchRoute({ to: '/' }));
  return { manifest, current, isOpen, go, onHome, close };
}

function PaletteGroups({ onHome, close, ...context }: PaletteContext & { onHome: boolean; close: () => void }) {
  const { go } = context;
  const { preference, setPreference } = useContext(ColorModeContext);
  return (
    <>
      <CommandEmpty>No results found.</CommandEmpty>

      <CommandGroup heading='Places'>
        <CommandItem value='home overview' disabled={onHome} onSelect={() => go({ to: '/' })}>
          Home
        </CommandItem>
        {import.meta.env.DEV && (
          <CommandItem
            value='studio settings configuration modules contributors admins'
            onSelect={() => go({ to: '/settings' } as never)}
          >
            Studio settings
          </CommandItem>
        )}
        {extensions('places').map(({ spec, value: Places }) => (
          <Places key={spec.id} {...context} />
        ))}
      </CommandGroup>

      {installedModules()
        .filter(({ app }) => app.palette)
        .sort((a, b) => (a.app.paletteOrder ?? a.app.order) - (b.app.paletteOrder ?? b.app.order))
        .map(({ spec, app: { palette: Palette } }) => (
          <Fragment key={spec.id}>{Palette && <Palette {...context} />}</Fragment>
        ))}

      <CommandGroup heading='Appearance'>
        {APPEARANCE.map(option => (
          <CommandItem
            key={option.preference}
            value={'appearance theme color mode ' + option.label + ' ' + option.keywords}
            disabled={preference === option.preference}
            onSelect={() => {
              close();
              setPreference(option.preference);
            }}
          >
            {option.label}
            {preference === option.preference && (
              <span className='ml-auto shrink-0 text-xs text-muted-foreground'>Current</span>
            )}
          </CommandItem>
        ))}
      </CommandGroup>
    </>
  );
}

// The part of the screen you can see. On a phone the on-screen keyboard covers the bottom of the page, which a fixed
// dialog doesn't know about, so a palette a third of the way down left most of its list under the keyboard, where it
// couldn't be scrolled into view. On a phone the palette sits at the top of what's visible and its list ends above the
// keyboard, following it as it opens and closes (visualViewport).
function useVisibleArea(active: boolean): CSSProperties | undefined {
  const [area, setArea] = useState<{ top: number; height: number }>();
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!active || !viewport) return;
    const update = () => setArea({ top: viewport.offsetTop, height: viewport.height });
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [active]);
  return area && ({ '--visible-top': `${area.top}px`, '--visible-height': `${area.height}px` } as CSSProperties);
}

export default function CommandPaletteDialog({
  open,
  setOpen,
  returnFocus,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  returnFocus: RefObject<HTMLElement | null>;
}) {
  const navigate = useNavigate();
  const phone = usePhone();
  const context = usePaletteContext(
    to => {
      returnFocus.current = null;
      setOpen(false);
      navigate(to);
    },
    () => setOpen(false),
  );

  const visible = useVisibleArea(open && phone);

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      style={visible}
      className='max-sm:top-[calc(var(--visible-top,0px)+0.5rem)]'
      finalFocus={() => {
        const target = returnFocus.current;
        // Restore this opening's origin after the modal releases focus containment.
        // Never fall back to the dialog library's older focus history.
        queueMicrotask(() => {
          const active = document.activeElement;
          // A pointer dismissal that already focused another control keeps that focus.
          if (target?.isConnected && (active === document.body || active?.closest('[data-slot="dialog-content"]'))) {
            target.focus({ preventScroll: true });
          }
        });
        return false;
      }}
    >
      <Command>
        <CommandInput placeholder='Search the studio' />
        <CommandList className='max-sm:max-h-[calc(var(--visible-height,100dvh)-4.5rem)]'>
          <PaletteGroups {...context} />
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

// The same search in place, for a page that puts a search field in front of you (the front page): you type in the
// field itself, and what matches opens in a panel under it, over the page rather than in a dialog. Arrow keys move,
// Enter opens, Esc clears. The field's look is the page's; the panel is the palette's list. Like the palette, the panel
// opens with the field, before anything is typed, so you see what there is to search for.
export function InlineSearch({ className, placeholder }: { className: string; placeholder: string }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const context = usePaletteContext(
    to => {
      setOpen(false);
      setQuery('');
      navigate(to);
    },
    () => {
      setOpen(false);
      setQuery('');
    },
  );
  // A press anywhere else closes the results; typing again opens them.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);
  return (
    <div ref={box} className='relative'>
      <CommandPrimitive label='Search the studio' className='relative'>
        <div className={cn('flex items-center gap-2.5', className)}>
          <HugeiconsIcon icon={Search01Icon} size={16} className='shrink-0 text-muted-foreground' />
          <CommandPrimitive.Input
            value={query}
            onValueChange={value => {
              setQuery(value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={e => {
              if (e.key !== 'Escape') return;
              if (open) setOpen(false);
              else setQuery('');
            }}
            placeholder={placeholder}
            className='h-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground'
          />
        </div>
        <div
          className={cn(
            'absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl bg-popover p-1 text-left text-popover-foreground shadow-lg ring-1 ring-foreground/10',
            !open && 'hidden',
          )}
        >
          <CommandList className='max-h-[320px]'>
            <PaletteGroups {...context} />
          </CommandList>
        </div>
      </CommandPrimitive>
    </div>
  );
}
