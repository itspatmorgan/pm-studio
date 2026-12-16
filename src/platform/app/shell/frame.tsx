// How the shell frames the page: the one place that decides what of the studio is around it (README of the prototypes
// module, "Immersive"). App.tsx draws the rail by it, PrototypeLayout.tsx the item's navigation, and the mark below.
// Both stay mounted in the same place in the tree, so the open view isn't loaded again when the frame changes.
//   studio      the rail and the item's navigation
//   downloaded  a downloaded prototype: its navigation, and nothing else of the studio, which isn't there
//   standalone  a standalone section item on the deployed site (ItemType.standalone): the item alone, like an app
//   immersive   a file alone, with a mark that brings the studio back (src/platform/core/immersive.ts)
// A page can be shown immersive when its route says which file it shows (`staticData.immersive`, as router.tsx's item
// routes do), so the shell knows nothing about prototypes, and a module's page can do the same.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import {
  arriveAt,
  askedImmersive,
  isImmersive,
  openFile,
  toggleImmersive,
  type ImmersiveState,
} from '@/platform/core/immersive';
import { APP_NAME } from '@/platform/app/data/config';
import { MODULES } from '@/platform/app/data/modules';
import { downloaded } from '@/platform/app/data/downloaded';
import { cn } from '#studio/runtime';
import { Logo } from './Logo';
import { previewShortcut, shortcutLabel } from './artifactShortcuts';

declare module '@tanstack/react-router' {
  interface StaticDataRouteOption {
    /** The file this page shows, from its loader's data, so it can be shown immersive: its permanent ID, and whether its
     * item lists it in meta.json "immersive". null when it shows none. */
    immersive?: (loaderData: unknown) => { file: string; listed: boolean } | null;
  }
}

export type Frame = 'studio' | 'downloaded' | 'standalone' | 'immersive';

type FrameState = {
  frame: Frame;
  /** The page can be shown immersive now: it shows a file, in the studio's frame or already immersive. */
  canImmerse: boolean;
  /** Go in or come out (the rail's Immersive button, ⌘., the mark). */
  toggle: () => void;
};

export const FrameContext = createContext<FrameState>({ frame: 'studio', canImmerse: false, toggle: () => {} });
export const useFrame = () => useContext(FrameContext);

// The address the page loaded with, read once: a link's own ask lasts only as long as the arrival.
const asked = typeof window === 'undefined' ? null : askedImmersive(window.location.search);

/** The frame App.tsx provides. */
export function useFrameState(): FrameState {
  // A standalone section item, on the deployed site. (Locally it keeps the studio, so it can still be edited.)
  const standalone = useRouterState({
    select: s =>
      !import.meta.env.DEV &&
      MODULES.some(m => m.section?.items?.standalone && s.location.pathname.startsWith(`/${m.section.key}/`)),
  });
  // The file the page shows, as its deepest route that declares one says.
  const shown = useRouterState({
    select: s => {
      for (const match of [...s.matches].reverse()) {
        const declare = match.staticData?.immersive;
        if (declare) {
          const page = declare(match.loaderData);
          return page ? `${page.listed ? '+' : '-'}${page.file}` : null;
        }
      }
      return null;
    },
  });
  const file = shown && shown.slice(1);
  const listed = shown?.startsWith('+') ?? false;

  const [state, setState] = useState<ImmersiveState>(() => arriveAt(file));
  useEffect(() => setState(at => openFile(at, file)), [file]);
  const on = isImmersive(state, file, { asked, listed });

  // A downloaded prototype or a standalone item has no studio to come back to, so it's never immersive.
  const frame: Frame = downloaded ? 'downloaded' : standalone ? 'standalone' : on ? 'immersive' : 'studio';
  const canImmerse = file !== null && (frame === 'studio' || frame === 'immersive');
  const value = useMemo(
    () => ({ frame, canImmerse, toggle: () => setState(at => toggleImmersive(at, file, on)) }),
    [frame, canImmerse, file, on],
  );
  // ⌘. (Ctrl+. on Windows) goes in and comes out. A view's page sends it here too (artifactShortcuts.ts).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (previewShortcut(e) !== 'immersive' || !value.canImmerse) return;
      e.preventDefault();
      e.stopPropagation();
      value.toggle();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [value]);
  return value;
}

/** The mark that stands for the studio while a file is immersive: its name at first, then only its logo until it's
 * pointed at. Choosing it brings the studio back. */
export function ImmersiveMark() {
  const { frame, toggle } = useFrame();
  const on = frame === 'immersive';
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!on) return setSettled(false);
    const timer = setTimeout(() => setSettled(true), 4000);
    return () => clearTimeout(timer);
  }, [on]);
  if (!on) return null;
  // Its own compositing layer: iOS Safari can otherwise paint a view's frame, inside the page's scroll area, over a
  // fixed element.
  return (
    <button
      type='button'
      onClick={toggle}
      aria-label={`Show ${APP_NAME}`}
      title={`Show ${APP_NAME} (${shortcutLabel('immersive')})`}
      className={cn(
        'group fixed top-3 left-3 z-50 flex [transform:translateZ(0)] h-9 items-center rounded-full bg-background/85 pr-3.5 pl-[11px] text-foreground shadow-md ring-1 ring-foreground/10 backdrop-blur-xs transition-[padding,background-color] duration-300 ease-out',
        'animate-in fade-in-0 slide-in-from-top-1 hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        // Settled, it's a circle: 11 + 14 + 11 = the 36px height (h-9).
        settled && 'pr-[11px]',
      )}
    >
      <span className='flex w-3.5 shrink-0 justify-center'>
        <Logo className='h-3.5 w-auto' />
      </span>
      <span
        className={cn(
          'overflow-hidden text-sm font-medium whitespace-nowrap transition-[max-width,opacity,margin] duration-300 ease-out',
          settled
            ? 'ml-0 max-w-0 opacity-0 group-hover:ml-2 group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-40 group-focus-visible:opacity-100'
            : 'ml-2 max-w-40 opacity-100',
        )}
      >
        {APP_NAME}
      </span>
    </button>
  );
}
