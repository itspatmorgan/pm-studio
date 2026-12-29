import { useCallback, useEffect, useRef, useState } from 'react';
import type { WordsAnswer } from './films.ts';

/** How a post's words stand with its file. `changed`: the file changed while they were being changed here, so nothing is
 *  saved until one of the two is chosen. */
export type Standing = 'idle' | 'saving' | 'saved' | 'failed' | 'changed';

const PAUSE = 500;
const AGAIN = 2000;

/** A post's words, saved to their file as they're typed, and read again when the file changes. */
export function useWords(inFile: string, save: (words: string, was: string) => Promise<WordsAnswer>) {
  const [words, setWords] = useState(inFile);
  const [standing, setStanding] = useState<Standing>('idle');
  const now = useRef({ words: inFile, file: inFile, theirs: undefined as string | undefined, busy: false, timer: 0, save });
  now.current.save = save;

  const store = useCallback(async () => {
    const live = now.current;
    clearTimeout(live.timer);
    if (live.theirs !== undefined) return;
    if (live.busy) return void (live.timer = window.setTimeout(store, 200));
    const next = live.words.trim();
    if (next === live.file) return setStanding(was => (was === 'idle' ? was : 'saved'));
    live.busy = true;
    try {
      const answer = await live.save(next, live.file);
      if (!answer.saved) {
        live.theirs = answer.words;
        return setStanding('changed');
      }
      live.file = next;
      if (live.words.trim() === next) setStanding('saved');
      else live.timer = window.setTimeout(store, 200);
    } catch {
      setStanding('failed');
      live.timer = window.setTimeout(store, AGAIN);
    } finally {
      live.busy = false;
    }
  }, []);

  const change = (next: string) => {
    const live = now.current;
    live.words = next;
    setWords(next);
    if (live.theirs !== undefined) return;
    setStanding('saving');
    clearTimeout(live.timer);
    live.timer = window.setTimeout(store, PAUSE);
  };

  /** Settles words changed in both places. */
  const settle = (keep: 'mine' | 'file') => {
    const live = now.current;
    if (live.theirs === undefined) return;
    live.file = live.theirs;
    live.theirs = undefined;
    if (keep === 'file') {
      live.words = live.file;
      setWords(live.file);
    }
    void store();
  };

  // The file changed and nothing here is waiting to be saved, so its words are the ones to show.
  useEffect(() => {
    const live = now.current;
    if (live.busy || inFile === live.file || live.words.trim() !== live.file) return;
    live.file = inFile;
    live.words = inFile;
    setWords(inFile);
  }, [inFile]);

  useEffect(() => {
    const live = now.current;
    const leaving = (event: BeforeUnloadEvent) => {
      if (live.words.trim() !== live.file) event.preventDefault();
    };
    addEventListener('beforeunload', leaving);
    return () => {
      removeEventListener('beforeunload', leaving);
      // Going to another page of the studio saves what was typed last, at once.
      clearTimeout(live.timer);
      if (live.theirs === undefined && !live.busy && live.words.trim() !== live.file) void live.save(live.words.trim(), live.file).catch(() => {});
    };
  }, []);

  return { words, standing, change, settle, store };
}
