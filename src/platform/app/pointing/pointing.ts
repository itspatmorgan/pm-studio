// What someone has open and selected, for an agent that asks (`pnpm studio here`; src/platform/context/pointing.md). It's
// read when it's asked for, so nothing is recorded as they work, and only in a local studio.
import { useEffect, useRef } from 'react';
import type { AnyRouter } from '@tanstack/react-router';
import { describeElement, frameDocuments, type Pointed } from './element';
import { startPointing } from './start';

type Reader = () => object | null | undefined;
const readers = new Set<Reader>();

/** Says what's selected on this page, such as the moment a video is at: plain values, in an agent's words. */
export function usePointing(read: Reader) {
  const latest = useRef(read);
  latest.current = read;
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const reader = () => latest.current();
    readers.add(reader);
    return () => void readers.delete(reader);
  }, []);
}

// The element pointed at (Pointer.tsx), and who's waiting for one.
let pointed: Element | null = null;
let chosen: (() => void) | null = null;
export const setPointed = (element: Element | null, choosing: boolean) => {
  pointed = element;
  if (choosing) return;
  chosen?.();
  chosen = null;
};

const MOST_TEXT = 4000;
/** The words selected on the page, or in a view on it. */
function selectedText() {
  for (const page of [document, ...frameDocuments(document)]) {
    const text = page.getSelection()?.toString().trim();
    if (text) return text.length > MOST_TEXT ? `${text.slice(0, MOST_TEXT)}…` : text;
  }
  return undefined;
}

export type Here = {
  title: string;
  address: string;
  file?: string;
  type?: string;
  showing?: 'source';
  pointedAt?: Pointed;
  selectedText?: string;
};

function here(router: AnyRouter): Here {
  const open = router.state.matches.map((match: { loaderData?: unknown }) => match.loaderData).findLast(isItem);
  const page: Here = {
    title: document.title,
    address: location.href,
    ...(open && { file: `src${open.filePath}`, type: open.fileType }),
    ...(new URLSearchParams(location.search).get('mode') === 'source' && { showing: 'source' as const }),
  };
  for (const read of readers) Object.assign(page, read());
  if (pointed?.isConnected) page.pointedAt = describeElement(pointed);
  page.selectedText ??= selectedText();
  return page;
}
const isItem = (data: unknown): data is { filePath: string; fileType: string } =>
  Boolean(data && typeof data === 'object' && 'filePath' in data && 'fileType' in data);

// Leaving for a view on the page counts too, as a blur.
const USES = ['pointerdown', 'keydown', 'focus', 'blur'];

/** Answers the dev server when an agent asks it (vite-pointing-plugin.js). */
export function answerPointing(router: AnyRouter) {
  // When this page was last used, so an agent hears from the right one of several.
  let used = Date.now();
  const use = () => {
    used = Date.now();
  };
  for (const event of USES) window.addEventListener(event, use, true);
  const page = `${used}-${Math.random()}`;
  const answer = ({ ask }: { ask: string }) =>
    import.meta.hot?.send('studio:pointed', {
      ask,
      page,
      used,
      visible: document.visibilityState === 'visible',
      here: here(router),
    });
  // The agent asks the person to click what they mean, and hears once they have, or have called it off.
  const choose = ({ ask, on, start }: { ask: string; on: string; start: boolean }) => {
    if (on !== page) return;
    chosen = start ? () => answer({ ask }) : null;
    startPointing(start);
  };
  import.meta.hot?.on('studio:pointing', answer);
  import.meta.hot?.on('studio:point', choose);
  return () => {
    import.meta.hot?.off('studio:pointing', answer);
    import.meta.hot?.off('studio:point', choose);
    for (const event of USES) window.removeEventListener(event, use, true);
  };
}
