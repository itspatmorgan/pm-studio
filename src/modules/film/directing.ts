// Directing a video as it plays: how the version showing is set, tried out until it's saved. It's saved to files, through the studio's own
// saving, so whoever makes the video reads the same thing.
import { type Prototype, readSource, SourceChanged, writeSource } from '#studio/data';
import { type Dials, sameSetting, type Setting, settingOf, setTo } from './dials.ts';
import { parseVideo, savedAsNew, savedIn, type VideoFile, writeVideo } from './video.ts';
import type { Live } from './VideoStage';

type State = {
  /** Whether it's set differently from how it's saved. */
  changed: boolean;
  saving: boolean;
  canUndo: boolean;
  canRedo: boolean;
};
/** The most to wait for the video to be laid out as it was just saved. */
const LAID = 5000;

// What's being tried in each version, so looking at another one or reloading the page doesn't lose it.
const TRYING = 'videos:trying';
function tried(): Record<string, Setting> {
  try {
    return JSON.parse(sessionStorage.getItem(TRYING) ?? '{}') as Record<string, Setting>;
  } catch {
    return {};
  }
}
function keepTrying(key: string, setting?: Setting) {
  const { [key]: _, ...others } = tried();
  try {
    sessionStorage.setItem(TRYING, JSON.stringify(setting ? { ...others, [key]: setting } : others));
  } catch {}
}
const keyOf = (proto: Prototype, path: string, version = '') => `${proto.contributorKey}/${proto.id}/${path} ${version}`;
/** Whether something is being tried in a version and isn't saved. */
export const isTrying = (proto: Prototype, path: string, version: string) => keyOf(proto, path, version) in tried();

export class Directing {
  private live: Live;
  private proto: Prototype;
  private path: string;
  private version?: string;
  private state: State = { changed: false, saving: false, canUndo: false, canRedo: false };
  private listeners = new Set<() => void>();
  private before: Setting[] = [];
  private after: Setting[] = [];
  /** How an older version is set. The newest is set as its edit's files say. */
  private own?: Setting;
  private trying?: Setting;
  // What the video was last told to show, and what its files said then.
  private told = false;
  private saved?: Dials;
  private stop: () => void;

  /** `version` is the one showing, or nothing before the video has any. */
  constructor(live: Live, proto: Prototype, path: string, version: string | undefined, own?: Setting) {
    this.live = live;
    this.proto = proto;
    this.path = path;
    this.version = version;
    this.own = own;
    this.trying = tried()[keyOf(proto, path, version)];
    this.stop = live.subscribe(this.follow);
    this.follow();
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  now = () => this.state;
  private tell(change: Partial<State>) {
    const next = { ...this.state, ...change };
    if ((Object.keys(next) as (keyof State)[]).every(key => next[key] === this.state[key])) return;
    this.state = next;
    for (const listener of this.listeners) listener();
  }
  close() {
    this.stop();
    if (this.told) this.live.set();
  }
  /** An older version's setting, as its file has it now. */
  setAs(own?: Setting) {
    if (JSON.stringify(own) === JSON.stringify(this.own)) return;
    this.own = own;
    this.show();
  }

  // Its files can change while it's open.
  private follow = () => {
    const { saved } = this.live.state();
    if (!saved || saved === this.saved) return;
    const again = !this.saved || !sameSetting(settingOf(saved), settingOf(this.saved));
    this.saved = saved;
    if (again) this.show();
  };
  /** How this version is saved. */
  private base = () => (this.own ? setTo(this.saved!, this.own) : this.saved!);
  /** How it's showing. */
  private dials = () => (this.trying ? setTo(this.base(), this.trying) : this.base());

  private show(trying = this.trying) {
    if (!this.saved) return;
    this.trying = trying;
    const dials = this.dials();
    const changed = !sameSetting(settingOf(dials), settingOf(this.base()));
    if (!changed) this.trying = undefined;
    keepTrying(keyOf(this.proto, this.path, this.version), this.trying);
    // As its files have it, it follows them.
    const asked = changed || Boolean(this.own);
    if (asked || this.told) this.live.set(asked ? dials : undefined);
    this.told = asked;
    this.tell({ changed, canUndo: this.before.length > 0, canRedo: this.after.length > 0 });
  }

  /** A step someone can undo: the start of a drag. */
  mark = () => {
    if (!this.saved) return;
    const setting = settingOf(this.dials());
    const last = this.before.at(-1);
    if (last && sameSetting(last, setting)) return;
    this.before.push(setting);
    this.after = [];
    this.tell({ canUndo: true, canRedo: false });
  };
  set = (name: string, to: { at: number; for: number } | number) => {
    if (this.saved?.[name]) this.show({ ...settingOf(this.dials()), [name]: to });
  };
  undo = () => this.step(this.before, this.after);
  redo = () => this.step(this.after, this.before);
  private step(from: Setting[], to: Setting[]) {
    if (!this.saved) return;
    const setting = settingOf(this.dials());
    // A drag that ended where it began left nothing to see.
    let next = from.pop();
    while (next && sameSetting(next, setting)) next = from.pop();
    if (next) to.push(setting);
    this.show(next ?? this.trying);
  }

  /** Back to how it's saved, which undo can take back. */
  reset = () => {
    this.mark();
    this.trying = undefined;
    this.show();
  };
  /** Into this version. The newest is the one the edit's own files set. */
  save = async () => {
    const setting = settingOf(this.dials());
    await this.keep(setting, !this.own, video => (this.version ? savedIn(video, this.version, setting) : video));
    if (this.own) this.own = setting;
    this.trying = undefined;
    this.show();
  };
  /** As the next version, which the edit's files set from then on. The others stay as they're saved. */
  saveAsNew = async (name: string) => {
    const setting = settingOf(this.dials());
    const was = settingOf(this.saved!);
    await this.keep(setting, true, video => savedAsNew(video, name, setting, was));
    // It's shown until the page moves on to the new one.
    keepTrying(keyOf(this.proto, this.path, this.version));
  };

  /** Throws when it couldn't be, with what was being tried still there. */
  private async keep(setting: Setting, inEdit: boolean, change: (video: VideoFile) => VideoFile) {
    const was = this.saved!;
    this.tell({ saving: true });
    try {
      if (inEdit) {
        const dials = setTo(was, setting);
        await this.live.save(dials);
        this.live.set(dials);
        await this.laid(setting);
      }
      try {
        // The cut in the video's own file, which other editors open, is the edit's.
        await this.write(source => writeVideo(source, change(parseVideo(source)!), inEdit ? this.live.state().clips : undefined));
      } catch (error) {
        if (inEdit) await this.live.save(was);
        this.show(setting);
        throw error;
      }
    } finally {
      this.tell({ saving: false });
    }
  }
  /** Until the video is laid out from its files as they were just saved, since its clips are written too. */
  private laid(setting: Setting) {
    const done = () => sameSetting(setting, settingOf(this.live.state().saved ?? {}));
    if (done()) return;
    return new Promise<void>(resolve => {
      const end = () => (window.clearTimeout(timer), stop(), resolve());
      const timer = window.setTimeout(end, LAID);
      const stop = this.live.subscribe(() => done() && end());
    });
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
}
