// The one mix we all work on: the file _sound/mix.json. A change made in the Sound view is saved as you make it, and a
// change made to the file shows up here while it plays. Neither undoes the other: only what you moved is yours.
import { callFunction } from '@module/functions';
import { useSyncExternalStore } from 'react';
import type saveMix from '../_functions/save-sound-mix';
import meta from '../meta.json';
import file from '../_sound/mix.json';
import address from '../_sound/mix.json?url';
import { plain, type Mix, type Param, type SoundId, type Strip } from './soundMix';

type Id = Strip | SoundId;
export type Flat = Record<string, number>;
const pathOf = (scene: keyof Mix, id: Id, param: Param) => `${scene}/${id}/${param}`;

/** Every setting that isn't plain, by where it is, so two mixes can be compared one setting at a time. */
export function flatten(mix: Mix): Flat {
  const flat: Flat = {};
  for (const [scene, ids] of Object.entries(mix))
    for (const [id, settings] of Object.entries(ids))
      for (const [param, value] of Object.entries(settings)) if (value !== plain(id as Id, param as Param)) flat[`${scene}/${id}/${param}`] = value;
  return flat;
}
export function unflatten(flat: Flat): Mix {
  const mix: Record<string, Record<string, Record<string, number>>> = { day: {}, golden: {}, dusk: {}, night: {}, touch: {} };
  for (const path of Object.keys(flat).sort()) {
    const [scene, id, param] = path.split('/') as [string, string, string];
    ((mix[scene] ??= {})[id] ??= {})[param] = flat[path]!;
  }
  return mix as Mix;
}
/** Which settings differ. */
export const differing = (a: Flat, b: Flat) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(path => a[path] !== b[path]);

type State = { mix: Mix; status: 'saved' | 'saving' | 'unsaved'; problem: string; arrived: ReadonlySet<string>; undo: boolean; redo: boolean };

class SharedMix {
  private flat = flatten(file as Mix);
  /** The file, as it was last seen or written. */
  private saved = this.flat;
  private past: Flat[] = [];
  private future: Flat[] = [];
  private gesture = { path: '', at: 0 };
  private timer = 0;
  private arrivedTimer = 0;
  private work: Promise<void> = Promise.resolve();
  /** Being tried, so nothing moved here reaches the file. */
  trying = false;
  /** What was just written here, and until when it's checked that nobody writing at the same moment undid it. */
  private claims = new Map<string, number>();
  private checkTimer = 0;
  private listeners = new Set<() => void>();
  private state: State = { mix: unflatten(this.flat), status: 'saved', problem: '', arrived: new Set(), undo: false, redo: false };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  now = () => this.state;

  private show(change: Partial<State> = {}) {
    this.state = { ...this.state, ...change, mix: change.mix ?? this.state.mix, undo: this.past.length > 0, redo: this.future.length > 0 };
    for (const listener of this.listeners) listener();
  }

  private become(flat: Flat) {
    this.flat = flat;
    this.show({ mix: unflatten(flat) });
    this.save();
  }

  set = (scene: keyof Mix, id: Id, param: Param, to: number) => {
    const value = Math.round(to * 100) / 100;
    const path = pathOf(scene, id, param);
    const now = performance.now();
    // One drag is one step back, even where it moves two settings, as a pull on the EQ can.
    const gesture = `${scene}/${id}`;
    if (gesture !== this.gesture.path || now - this.gesture.at > 800) this.remember();
    this.gesture = { path: gesture, at: now };
    const { [path]: _, ...rest } = this.flat;
    this.become(value === plain(id, param) ? rest : { ...rest, [path]: value });
  };

  /** Puts one scene, or everything, as another mix has it. */
  take = (from: Mix, scene?: keyof Mix) => {
    this.remember();
    const theirs = flatten(from);
    const inScene = (path: string) => !scene || path.startsWith(`${scene}/`);
    this.become(Object.fromEntries([...Object.entries(this.flat).filter(([path]) => !inScene(path)), ...Object.entries(theirs).filter(([path]) => inScene(path))]));
  };

  private remember() {
    this.past = [...this.past.slice(-99), this.flat];
    this.future = [];
    this.gesture = { path: '', at: 0 };
  }
  undo = () => {
    const before = this.past.pop();
    if (!before) return;
    this.future.push(this.flat);
    this.gesture = { path: '', at: 0 };
    this.become(before);
  };
  redo = () => {
    const after = this.future.pop();
    if (!after) return;
    this.past.push(this.flat);
    this.become(after);
  };

  private save() {
    if (this.trying) return;
    this.show({ status: 'saving' });
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.sync, 350);
  }

  /**
   * Brings this mix and the file together: first what's new in the file, then what's been moved here. It reads the file
   * right before it writes, does one round at a time, and looks again soon after, so neither side's changes are lost.
   */
  sync = () => {
    if (this.trying) return;
    this.work = this.work.then(async () => {
      try {
        const found = await fetch(address, { cache: 'no-store' });
        if (!found.ok) throw new Error('The mix’s file can’t be read.');
        this.takeIn(flatten((await found.json()) as Mix));
        const mine = this.flat;
        if (differing(mine, this.saved).length) {
          await callFunction<typeof saveMix>(meta, 'save-sound-mix', unflatten(mine));
          for (const path of differing(mine, this.saved)) this.claims.set(path, performance.now() + 2000);
          this.saved = mine;
          window.clearTimeout(this.checkTimer);
          // Not the same wait for everyone, or two windows would keep colliding.
          this.checkTimer = window.setTimeout(this.sync, 300 + Math.random() * 600);
        }
        if (this.flat === mine) this.show({ status: 'saved', problem: '' });
      } catch (error) {
        this.show({ status: 'unsaved', problem: error instanceof Error ? error.message : '' });
      }
    });
  };

  /** Whatever you've moved since the file was last read stays where you put it. */
  private takeIn(next: Flat) {
    const now = performance.now();
    for (const [path, until] of this.claims) if (until < now) this.claims.delete(path);
    const mine = new Set([...differing(this.flat, this.saved), ...this.claims.keys()]);
    const news = differing(next, this.saved).filter(path => !mine.has(path));
    this.saved = next;
    if (!news.length) return;
    this.remember();
    const merged = { ...this.flat };
    for (const path of news) {
      if (path in next) merged[path] = next[path]!;
      else delete merged[path];
    }
    this.flat = merged;
    this.show({ mix: unflatten(merged), arrived: new Set(news) });
    window.clearTimeout(this.arrivedTimer);
    this.arrivedTimer = window.setTimeout(() => this.show({ arrived: new Set() }), 4000);
  }
}

export const sharedMix = new SharedMix();
export const useSharedMix = () => useSyncExternalStore(sharedMix.subscribe, sharedMix.now);

// Both imports are taken here, so a change to the file doesn't reload the view, or lose what can be undone.
if (import.meta.hot) import.meta.hot.accept(['../_sound/mix.json', '../_sound/mix.json?url'], sharedMix.sync);
