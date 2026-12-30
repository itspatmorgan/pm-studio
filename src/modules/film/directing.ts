// Directing a video as it plays: how its dials are set, and what can be undone. It's saved to files, through the studio's own saving,
// so whoever makes the video reads the same thing.
import { type Prototype, readSource, SourceChanged, writeSource } from '#studio/data';
import { type Amount, type Dials, sameSetting, settingOf, type Stretch } from './dials.ts';
import { parseVideo, writeVideo } from './video.ts';
import type { Live } from './VideoStage';

type State = { saving: 'saved' | 'saving' | 'failed'; canUndo: boolean; canRedo: boolean };
const SETTLES = 400;
const AGAIN = 2000;

export class Directing {
  private live: Live;
  private proto: Prototype;
  private path: string;
  private state: State;
  private listeners = new Set<() => void>();
  private before: Dials[] = [];
  private after: Dials[] = [];
  private unsaved: Dials | undefined;
  private timer = 0;
  // One save at a time, each made to the file as it is by then.
  private work: Promise<unknown> = Promise.resolve();

  constructor(live: Live, proto: Prototype, path: string) {
    this.live = live;
    this.proto = proto;
    this.path = path;
    this.state = { saving: 'saved', canUndo: false, canRedo: false };
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  now = () => this.state;
  private tell(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }
  close() {
    window.clearTimeout(this.timer);
    if (this.unsaved) void this.keepDials();
  }

  /** A step someone can undo: the start of a drag. */
  mark = () => {
    const { dials } = this.live.state();
    if (!dials || this.before.at(-1) === dials) return;
    this.before.push(dials);
    this.after = [];
    this.tell({ canUndo: true, canRedo: false });
  };
  set = (name: string, to: { at: number; for: number } | number) => {
    const { dials } = this.live.state();
    const dial = dials?.[name];
    if (dial) this.show({ ...dials, [name]: typeof to === 'number' ? ({ ...dial, value: to } as Amount) : ({ ...dial, ...to } as Stretch) });
  };
  undo = () => this.step(this.before, this.after);
  redo = () => this.step(this.after, this.before);
  private step(from: Dials[], to: Dials[]) {
    const { dials } = this.live.state();
    // A drag that ended where it began left nothing to see.
    let next = from.pop();
    while (next && dials && sameSetting(settingOf(next), settingOf(dials))) next = from.pop();
    if (next && dials) {
      to.push(dials);
      this.show(next);
    }
    this.tell({ canUndo: this.before.length > 0, canRedo: this.after.length > 0 });
  }

  private show(dials: Dials) {
    this.live.set(dials);
    this.unsaved = dials;
    this.later(SETTLES);
  }
  private later(wait: number) {
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => void this.keepDials(), wait);
  }
  private async write(change: (source: string) => string) {
    for (let tries = 0; ; tries++) {
      const { content, version } = await readSource(this.proto, this.path);
      try {
        const next = change(content);
        if (next !== content) await writeSource(this.proto, this.path, next, version);
        return;
      } catch (error) {
        // Someone else saved it in between. Theirs is read first, then this goes on top.
        if (!(error instanceof SourceChanged) || tries > 2) throw error;
      }
    }
  }
  private keepDials() {
    const dials = this.unsaved;
    if (!dials) return;
    this.tell({ saving: 'saving' });
    this.work = this.work.then(async () => {
      try {
        await this.live.save(dials);
        if (this.unsaved !== dials) return;
        // The cut in the video's own file, which other editors open, says the same.
        await this.write(source => writeVideo(source, parseVideo(source)!, this.live.state().clips));
        if (this.unsaved !== dials) return;
        this.unsaved = undefined;
        // The file has it now, so the video follows the file again.
        this.live.set();
        this.tell({ saving: 'saved' });
      } catch {
        this.tell({ saving: 'failed' });
        this.later(AGAIN);
      }
    });
    return this.work;
  }
}
