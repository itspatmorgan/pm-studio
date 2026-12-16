// How the shell frames the page: the one place that decides what of the studio is around it (README of the prototypes
// module, "Immersive"). App.tsx draws the rail by it, PrototypeLayout.tsx the item's navigation, and the mark below.
// Both stay mounted in the same place in the tree, so the open view isn't loaded again when the frame changes.
//   studio      the rail and the item's navigation
//   downloaded  a downloaded prototype: its navigation, and nothing else of the studio, which isn't there
//   immersive   the page alone, with a mark that brings the studio back
// Immersive is the address: a page is immersive while its address has ?immersive, so a link says how it opens, Back
// and Forward go in and out, and a link to another page, which doesn't carry it, lands in the studio.
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, useRouterState } from '@tanstack/react-router';
import { APP_NAME } from '@/platform/app/data/config';
import { downloaded } from '@/platform/app/data/downloaded';
import { cn } from '#studio/runtime';
import { Logo } from './Logo';

export type Frame = 'studio' | 'downloaded' | 'immersive';

type FrameState = {
  frame: Frame;
  /** Go in or come out (the rail's Immersive button, the mark): adds or removes ?immersive. */
  toggle: () => void;
};

export const FrameContext = createContext<FrameState>({ frame: 'studio', toggle: () => {} });
export const useFrame = () => useContext(FrameContext);

/** The frame App.tsx provides. */
export function useFrameState(): FrameState {
  const router = useRouter();
  const immersive = useRouterState({ select: s => new URLSearchParams(s.location.searchStr).has('immersive') });
  // A downloaded prototype has no studio to come back to, so it's never immersive.
  const frame: Frame = downloaded ? 'downloaded' : immersive ? 'immersive' : 'studio';
  const toggle = () => {
    // The history's address keeps a deployment's base path, which the router's location leaves out.
    const url = new URL(router.history.location.href, window.location.href);
    if (immersive) url.searchParams.delete('immersive');
    else url.searchParams.set('immersive', '');
    router.history.push(url.pathname + url.search.replace(/immersive=(&|$)/, 'immersive$1') + url.hash);
  };
  return { frame, toggle };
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
