// How the shell frames the page: the one place that decides what of the studio is around it (README of the prototypes
// module, "Frames"). App.tsx draws the rail or the immersive bar by it (MainNav.tsx), and the section navigation
// (shell/nav/SectionNav.tsx) is a column beside the page or a panel over it.
//   studio      docked: the rail, and each section's navigation fixed beside the page
//   immersive   floating: the page gets the whole window, with a small floating bar for the places, search and the
//               page's navigation, which opens over the page when asked for
//   downloaded  a downloaded prototype: its navigation, and nothing else of the studio, which isn't there
//   alone       the page and nothing else, to look at: another site shows it inside a page of its own (scenes.ts)
// The studio declares which of studio and immersive a page opens in, in a local studio and on the published site
// (studio.config.json `frame`): typically docked locally, where you build, and floating on the published site, where
// people view. Anyone, visitors included, can switch inside an item or a page of a section (Dock navigation on the
// immersive bar, Float navigation on the rail), where the navigation matters; Home and a section's index are where you
// choose what to open. The browser remembers the choice and it holds on every page, so whoever wants the navigation
// fixed has it everywhere. It's never in an address, so every link opens as the studio or the person chose.
import { createContext, useCallback, useContext, useState } from 'react';
import { CONFIG } from '@/platform/app/data/config';
import { downloaded } from '@/platform/app/data/downloaded';
import { FRAMES, type FrameName } from '@/platform/core/config';
import { addressFrame } from './scenes';

export type Frame = FrameName | 'downloaded' | 'alone';

type FrameState = {
  frame: Frame;
  /** Whether this page offers switching: a page deeper than a place, not framed by its address. */
  switchable: boolean;
  /** Switch between studio and immersive, remembered by this browser. */
  toggle: () => void;
};

export const FrameContext = createContext<FrameState>({ frame: 'studio', switchable: false, toggle: () => {} });
export const useFrame = () => useContext(FrameContext);

// The person's own choice, if they made one, remembered by the browser like the navigation's open or closed.
const CHOICE_KEY = 'design-studio:frame';
function chosen(): FrameName | null {
  try {
    const value = localStorage.getItem(CHOICE_KEY);
    return (FRAMES as readonly (string | null)[]).includes(value) ? (value as FrameName) : null;
  } catch {
    return null;
  }
}

/** The frame the studio declares here: its local one in a local studio, its published one on the deployed site. */
const declaredFrame = (): FrameName => CONFIG.frame[import.meta.env.DEV ? 'local' : 'published'];

/** The frame App.tsx provides, for a page deeper than a place or not (places.ts). A screen on a canvas asks for one in
 * its address (scenes.ts), and an embedded page never takes the person's choice, which belongs to the page around it. */
export function useFrameState(deep: boolean): FrameState {
  const asked = addressFrame();
  const switchable = deep && !asked && !downloaded;
  const [choice, setChoice] = useState<FrameName | null>(() => (window.top === window ? chosen() : null));
  const own = asked ?? choice ?? declaredFrame();
  const toggle = useCallback(() => {
    const next = own === 'studio' ? 'immersive' : 'studio';
    try {
      localStorage.setItem(CHOICE_KEY, next);
    } catch {}
    setChoice(next);
  }, [own]);
  // A downloaded prototype has no studio to come back to, so it has one frame.
  return { frame: downloaded ? 'downloaded' : own, switchable, toggle };
}
