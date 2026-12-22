// How the shell frames the page: the one place that decides what of the studio is around it (README of the prototypes
// module, "Frames"). App.tsx draws the rail or the immersive bar by it (MainNav.tsx), and the section navigation
// (shell/nav/SectionNav.tsx) is a column or a floating panel beside the page, or a sheet over it on a phone.
//   studio      the rail, and each section's navigation beside the page: for building
//   immersive   the page gets the whole window, with a small floating bar for the places, search and the page's
//               navigation, which opens over the page when asked for: for viewing
//   downloaded  a downloaded prototype: its navigation, and nothing else of the studio, which isn't there
//   alone       the page and nothing else, to look at: another site shows it inside a page of its own (scenes.ts)
// The studio declares which of studio and immersive a page opens in, in a local studio and on the published site
// (studio.config.json `frame`). On the published site that is the whole answer: visitors aren't asked. In a local studio
// a person can switch an item's frame for the rest of the visit (Immersive and Exit immersive, offered only inside an
// item or a page of a section, since Home and a section's index are where you choose what to open, not view it).
// The choice is kept for the tab, never in an address, so every link opens as the studio declares, and Home and the
// indexes keep the declared frame. The one exception is a view's full-screen address (places.ts), which opens it
// immersive with its navigation hidden: it's a link to the view, as it's meant to be met.
import { createContext, useCallback, useContext, useState } from 'react';
import { CONFIG } from '@/platform/app/data/config';
import { downloaded } from '@/platform/app/data/downloaded';
import { FRAMES, type FrameName } from '@/platform/core/config';
import { addressFrame } from './scenes';

export type Frame = FrameName | 'downloaded' | 'alone';

type FrameState = {
  frame: Frame;
  /** Whether this page offers switching: a page deeper than a place, in a local studio. */
  switchable: boolean;
  /** Switch between studio and immersive for the rest of the visit. */
  toggle: () => void;
};

export const FrameContext = createContext<FrameState>({ frame: 'studio', switchable: false, toggle: () => {} });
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
const declaredFrame = (): FrameName => CONFIG.frame[import.meta.env.DEV ? 'local' : 'published'];

/** The frame App.tsx provides, for where the page is (places.ts). A screen on a canvas asks for one in its address
 * (scenes.ts), as a view's full-screen address does, and an embedded page never takes the tab's choice, which belongs to
 * the page around it. */
export function useFrameState({ deep, fullScreen }: { deep: boolean; fullScreen: boolean }): FrameState {
  const asked = addressFrame() ?? (fullScreen ? 'immersive' : null);
  const switchable = import.meta.env.DEV && deep && !asked && !downloaded;
  const [choice, setChoice] = useState<FrameName | null>(() => (window.top === window ? chosen() : null));
  const own = asked ?? (switchable ? choice : null) ?? declaredFrame();
  const toggle = useCallback(() => {
    const next = own === 'studio' ? 'immersive' : 'studio';
    try {
      sessionStorage.setItem(CHOICE_KEY, next);
    } catch {}
    setChoice(next);
  }, [own]);
  // A downloaded prototype has no studio to come back to, so it has one frame.
  return { frame: downloaded ? 'downloaded' : own, switchable, toggle };
}
