import { createContext, useContext, type ReactNode } from 'react';
import type { Essay } from './essays';

// The essays a page has, newest first. A site reads them from its own content and Studio from what the site publishes, and either hands
// them in here, so every part on the page (the timeline, a count, an essay's neighbors) reads the same list.

const Essays = createContext<Essay[]>([]);

export function EssaysProvider({ essays, children }: { /** Newest first. */ essays: Essay[]; children: ReactNode }) {
  return <Essays.Provider value={essays}>{children}</Essays.Provider>;
}

/** The page's essays, newest first: none outside an `EssaysProvider`. */
export const useEssays = () => useContext(Essays);
