import { createContext, useContext, type ReactNode } from 'react';
import type { Essay } from './essays';

// The essays a page has, newest first. A site reads them from its own content and Studio from what the site publishes, and either hands
// them in here, so every part on the page (the timeline, a count, an essay's neighbors) reads the same list.

/** Undefined outside a provider, so a part can tell "no provider" from "no essays". */
const Essays = createContext<Essay[] | undefined>(undefined);
const none: Essay[] = [];
let warned = false;

export function EssaysProvider({ essays, children }: { /** Newest first. */ essays: Essay[]; children: ReactNode }) {
  return <Essays.Provider value={essays}>{children}</Essays.Provider>;
}

/** The page's essays, newest first: none outside an `EssaysProvider`, which it says once in the console, since a page that lists
 *  nothing looks like a page with nothing to list. It's also what two copies of UADS on one page look like (a dev server that kept
 *  the old copy after an install): restart it. */
export function useEssays() {
  const essays = useContext(Essays);
  if (essays) return essays;
  if (!warned && typeof window !== 'undefined') {
    warned = true;
    console.warn('UADS: a part read the essays outside an EssaysProvider, so it shows none. Wrap the page in one, or, if it is, restart the dev server: two copies of UADS are loaded.');
  }
  return none;
}
