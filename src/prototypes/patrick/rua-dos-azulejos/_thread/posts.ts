// The thread's posts, in the file _thread/posts.json. What's typed in the view is saved as it's typed, and a change made to the
// file shows in the view. A post you're in the middle of stays yours.
import { callFunction } from '@module/functions';
import { useSyncExternalStore } from 'react';
import type savePosts from '../_functions/save-posts';
import meta from '../meta.json';
import file from './posts.json';
import address from './posts.json?url';

type Words = Readonly<Record<string, string>>;
export type Status = 'saved' | 'saving' | 'unsaved';
type State = { posts: Words; status: Readonly<Record<string, Status>> };

class Posts {
  /** The file, as it was last read or written. */
  private inFile: Words = file;
  private state: State = { posts: file, status: {} };
  private listeners = new Set<() => void>();
  private timer = 0;
  private work: Promise<void> = Promise.resolve();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  now = () => this.state;

  private show(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  private changed = () => Object.keys(this.state.posts).filter(film => this.state.posts[film]!.trim() !== this.inFile[film]);
  private mark = (films: string[], status: Status) => this.show({ status: { ...this.state.status, ...Object.fromEntries(films.map(film => [film, status])) } });

  write = (film: string, words: string) => {
    this.show({ posts: { ...this.state.posts, [film]: words } });
    this.mark([film], 'saving');
    this.soon(500);
  };

  private soon(wait: number) {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.sync, wait);
  }

  /** Takes in what's new in the file, then writes what was typed here. It reads the file right before it writes, one round at a time. */
  sync = () => {
    this.work = this.work.then(async () => {
      try {
        const found = await fetch(address, { cache: 'no-store' });
        if (!found.ok) throw new Error('The posts can’t be read.');
        const theirs = (await found.json()) as Words;
        const mine = this.changed();
        this.inFile = theirs;
        const news = Object.keys(theirs).filter(film => !mine.includes(film) && theirs[film] !== this.state.posts[film]?.trim());
        if (news.length) this.show({ posts: { ...this.state.posts, ...Object.fromEntries(news.map(film => [film, theirs[film]!])) } });
        const next = { ...theirs, ...Object.fromEntries(mine.map(film => [film, this.state.posts[film]!.trim()])) };
        if (mine.length) await callFunction<typeof savePosts>(meta, 'save-posts', next);
        this.inFile = next;
        const typedSince = this.changed();
        this.mark(mine.filter(film => !typedSince.includes(film)), 'saved');
      } catch {
        this.mark(this.changed(), 'unsaved');
        this.soon(2000);
      }
    });
  };

  unsaved = () => this.changed().length > 0;
}

export const posts = new Posts();
export const usePosts = () => useSyncExternalStore(posts.subscribe, posts.now);

// Both imports are taken here, so a change to the file doesn't reload the view under whoever is typing.
if (import.meta.hot) import.meta.hot.accept(['./posts.json', './posts.json?url'], posts.sync);
addEventListener('beforeunload', event => {
  if (posts.unsaved()) event.preventDefault();
});
