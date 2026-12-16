// Immersive: the open file fills the window, and the studio folds away to one small mark in the top left corner that
// brings it back (src/platform/core/immersive.ts has the rules; README of the prototypes module, "Immersive").
// App.tsx holds the state and hides the rail; PrototypeLayout.tsx hides the prototype's navigation. Both stay mounted
// in the same place in the tree, so the open view isn't loaded again when the studio comes back.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { askedImmersive } from '@/platform/core/immersive';
import type { Prototype } from '@/platform/app/data/types';
import { APP_NAME } from '@/platform/app/data/config';
import { cn } from '#studio/runtime';
import { Logo } from './Logo';
import { previewShortcut, shortcutLabel } from './artifactShortcuts';

type Immersive = {
  /** The open file fills the window. */
  on: boolean;
  /** A file is open, so there's something to show immersive. */
  available: boolean;
  /** Go in or come out (the rail's button and ⌘.). */
  toggle: () => void;
  /** Show the file with this permanent ID immersive, once it's open (Present on a file's menu). */
  present: (artifact: string) => void;
  /** Bring the studio back. */
  leave: () => void;
};

export const ImmersiveContext = createContext<Immersive>({
  on: false,
  available: false,
  toggle: () => {},
  present: () => {},
  leave: () => {},
});
export const useImmersive = () => useContext(ImmersiveContext);

// The address the page loaded with, read once: a link's own ask outlives nothing past arriving.
const asked = typeof window === 'undefined' ? null : askedImmersive(window.location.search);

/** The state App.tsx provides. */
export function useImmersiveState(): Immersive {
  // The file open now, by permanent ID, and whether its prototype lists it in meta.json "immersive".
  const current = useRouterState({
    select: s => (s.matches.at(-1)?.params as { artifact?: string } | undefined)?.artifact ?? null,
  });
  const listed = useRouterState({
    select: s => {
      const proto = s.matches.map(m => (m.loaderData as { proto?: Prototype } | undefined)?.proto).find(Boolean);
      return Boolean(current && proto?.immersive?.includes(current));
    },
  });
  // The file the visitor arrived at. Going anywhere else, or bringing the studio back, ends the arrival. A view changing
  // its own address (?house=) is still the same file.
  const [arrival, setArrival] = useState<string | null>(current);
  const [presenting, setPresenting] = useState<string | null>(null);
  useEffect(() => {
    setArrival(at => (at === current ? at : null));
    setPresenting(at => (at === current ? at : null));
  }, [current]);

  const on = current !== null && ((arrival === current && (asked ?? listed)) || presenting === current);
  const state = useMemo(() => {
    const leave = () => {
      setArrival(null);
      setPresenting(null);
    };
    return {
      on,
      available: current !== null,
      toggle: () => (on ? leave() : setPresenting(current)),
      present: setPresenting,
      leave,
    };
  }, [on, current]);
  // ⌘. (Ctrl+. on Windows) goes in and comes out. A view's page sends it here too (artifactShortcuts.ts).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (previewShortcut(e) !== 'immersive' || !state.available) return;
      e.preventDefault();
      e.stopPropagation();
      state.toggle();
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [state]);
  return state;
}

/** The mark that stands for the studio while a file is immersive: its name at first, then only its logo until it's
 * pointed at. Choosing it brings the studio back. */
export function ImmersiveMark() {
  const { on, leave } = useImmersive();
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
      onClick={leave}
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
