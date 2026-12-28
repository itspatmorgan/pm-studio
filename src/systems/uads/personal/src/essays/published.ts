import { useEffect, useState } from 'react';
import copy from './published.json';

// The essays itspatmorgan.com has, newest first, from the list it publishes at /writing/essays.json, which it builds from its essays
// collection (Markdown files in the site's repository). What's drawn first is the copy seen last, so a page is never empty, and it matches
// the site once the answer comes. The site's `pnpm studio:essays` refreshes the copy.

export type PublishedEssay = { date: string; slug: string; title: string; about: string; pattern: string; seed: number; theme: string; featured: boolean };

export const PUBLISHED = 'https://itspatmorgan.com/writing/essays.json';

let latest = copy as PublishedEssay[];
let asked: Promise<void> | null = null;

/** The site's essays: the copy at first, then what it publishes. */
export function usePublishedEssays() {
  const [essays, setEssays] = useState(latest);
  useEffect(() => {
    asked ??= fetch(PUBLISHED)
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((list: unknown) => { if (Array.isArray(list) && list.length) latest = list as PublishedEssay[]; })
      .catch(() => {}); // Before the site publishes it, or offline: the copy stands.
    let on = true;
    asked.then(() => on && setEssays(latest));
    return () => { on = false; };
  }, []);
  return essays;
}
