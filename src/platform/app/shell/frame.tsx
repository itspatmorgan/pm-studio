// How the shell frames the page: the one place that decides what of the studio is around it (README of the prototypes
// module, "Frames"). App.tsx draws the rail or the immersive bar by it (MainNav.tsx), and the section navigation
// (shell/nav/SectionNav.tsx) is a column beside the page or a panel over it.
//   studio      the rail, and each section's navigation beside the page: for building
//   immersive   the page gets the whole window, with a small floating bar for the places, search and the page's
//               navigation, which opens over the page when asked for: for viewing
//   downloaded  a downloaded prototype: its navigation, and nothing else of the studio, which isn't there
// The studio declares which of studio and immersive a page opens in, in a local studio and on the published site
// (studio.config.json `frame`). A person can switch for the rest of their visit (the rail's Immersive, the bar's Show
// studio); the choice is kept for the tab, never in an address, so every link opens as the studio declares.
import { createContext, useCallback, useContext, useState } from 'react';
import { CONFIG } from '@/platform/app/data/config';
import { downloaded } from '@/platform/app/data/downloaded';
import { FRAMES, type FrameName } from '@/platform/core/config';
import { addressFrame } from './scenes';

export type Frame = FrameName | 'downloaded';

type FrameState = {
  frame: Frame;
  /** Switch between studio and immersive for the rest of the visit. */
  toggle: () => void;
};

export const FrameContext = createContext<FrameState>({ frame: 'studio', toggle: () => {} });
export const useFrame = () => useContext(FrameContext);

// The tab's own choice, if the person made one. Session storage is the tab's, so another tab, or a link opened
// tomorrow, starts from the declaration again.
const CHOICE_KEY = 'studio-frame';
function chosen(): FrameName | null {
  try {
    const value = sessionStorage.getItem(CHOICE_KEY);
    return (FRAMES as readonly (string | null)[]).includes(value) ? (value as FrameName) : null;
  } catch {
    return null;
  }
}

/** The frame the studio declares here: its local one in a local studio, its published one on the deployed site. */
export const declaredFrame = (): FrameName => CONFIG.frame[import.meta.env.DEV ? 'local' : 'published'];

/** The frame App.tsx provides. A screen on a canvas asks for one in its address (scenes.ts), and an embedded page
 * never takes the tab's choice, which belongs to the page around it. */
export function useFrameState(): FrameState {
  const [own, setOwn] = useState<FrameName>(
    () => addressFrame() ?? (window.top === window ? chosen() : null) ?? declaredFrame(),
  );
  const toggle = useCallback(() => {
    setOwn(current => {
      const next = current === 'studio' ? 'immersive' : 'studio';
      try {
        sessionStorage.setItem(CHOICE_KEY, next);
      } catch {}
      return next;
    });
  }, []);
  // A downloaded prototype has no studio to come back to, so it has one frame.
  return { frame: downloaded ? 'downloaded' : own, toggle };
}

// The item open on the page, which the immersive bar names beside its step back up to the item's section.
// PrototypeLayout tells the shell, as a SectionNav tells it that it's there.
export type OpenItem = { label: string };
export const OpenItemContext = createContext<(item: OpenItem | null) => void>(() => {});
