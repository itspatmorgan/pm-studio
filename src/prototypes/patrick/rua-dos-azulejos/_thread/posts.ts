// A thread's posts, kept in a file of its prototype's. What's typed in the view is saved as it's typed, and a change made to the
// file shows in the view. A post you're in the middle of stays yours.
type Words = Readonly<Record<string, string>>;
export type Status = 'saved' | 'saving' | 'unsaved';
type State = { posts: Words; status: Readonly<Record<string, Status>> };

export class Posts {
  /** The file, as it was last read or written. */
  private inFile: Words;
  private address: string;
  private save: (posts: Words) => Promise<unknown>;
  private state: State;
  private listeners = new Set<() => void>();
  private timer = 0;
  private work: Promise<void> = Promise.resolve();

  constructor(file: Words, address: string, save: (posts: Words) => Promise<unknown>) {
    this.inFile = file;
    this.address = address;
    this.save = save;
    this.state = { posts: file, status: {} };
    addEventListener('beforeunload', event => {
      if (this.changed().length) event.preventDefault();
    });
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  now = () => this.state;

  private show(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  private changed = () => Object.keys(this.state.posts).filter(video => this.state.posts[video]!.trim() !== this.inFile[video]);
  private mark = (videos: string[], status: Status) => this.show({ status: { ...this.state.status, ...Object.fromEntries(videos.map(video => [video, status])) } });

  write = (video: string, words: string) => {
    this.show({ posts: { ...this.state.posts, [video]: words } });
    this.mark([video], 'saving');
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
        const found = await fetch(this.address, { cache: 'no-store' });
        if (!found.ok) throw new Error('The posts can’t be read.');
        const theirs = (await found.json()) as Words;
        const mine = this.changed();
        this.inFile = theirs;
        const news = Object.keys(theirs).filter(video => !mine.includes(video) && theirs[video] !== this.state.posts[video]?.trim());
        if (news.length) this.show({ posts: { ...this.state.posts, ...Object.fromEntries(news.map(video => [video, theirs[video]!])) } });
        const next = { ...theirs, ...Object.fromEntries(mine.map(video => [video, this.state.posts[video]!.trim()])) };
        if (mine.length) await this.save(next);
        this.inFile = next;
        const typedSince = this.changed();
        this.mark(mine.filter(video => !typedSince.includes(video)), 'saved');
      } catch {
        this.mark(this.changed(), 'unsaved');
        this.soon(2000);
      }
    });
  };
}
