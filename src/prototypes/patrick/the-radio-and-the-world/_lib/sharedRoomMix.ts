// The one mix of the room's sound that everyone works on: the file _sound/room.json. A fader moved on the Sound Board is
// saved as it moves, and a change made to the file shows up on the board, and in the room, while it plays. Neither
// undoes the other: only what you moved is yours.
import { callFunction } from '@module/functions';
import { useSyncExternalStore } from 'react';
import type saveRoomMix from '../_functions/save-room-mix';
import meta from '../meta.json';
import file from '../_sound/room.json';
import address from '../_sound/room.json?url';
import { KEYS, PARAMS, cutsOf, whole, type Cut, type Param, type RoomMix } from './roomMix';

/** A setting's name, or the cuts made in the hall recording, which travel as one. */
export type Part = Param | 'room.cuts';
type State = { mix: RoomMix; cuts: Cut[]; status: 'saved' | 'saving' | 'unsaved'; problem: string; arrived: ReadonlySet<Part> };
/** Everything in the file, one value to a name, so two can be compared a setting at a time. */
type Flat = RoomMix & { 'room.cuts': string };
const PARTS: Part[] = [...KEYS, 'room.cuts'];
const flat = (given: unknown): Flat => ({ ...whole(given), 'room.cuts': JSON.stringify(cutsOf(given)) });
const differing = (a: Flat, b: Flat) => PARTS.filter(key => a[key] !== b[key]);
const cuts = (of: Flat) => JSON.parse(of['room.cuts']) as Cut[];

class SharedRoomMix {
  private mix = flat(file);
  /** The file, as it was last seen or written. */
  private saved = this.mix;
  private timer = 0;
  private arrivedTimer = 0;
  private checkTimer = 0;
  private work: Promise<void> = Promise.resolve();
  /** What was just written here, and until when it's checked that nobody writing at the same moment undid it. */
  private claims = new Map<Part, number>();
  private listeners = new Set<() => void>();
  private state: State = { mix: this.mix, cuts: cuts(this.mix), status: 'saved', problem: '', arrived: new Set() };

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  now = () => this.state;

  private show(change: Partial<State>) {
    this.state = { ...this.state, ...change };
    for (const listener of this.listeners) listener();
  }

  set = (key: Param, to: number) => {
    const { min, max } = PARAMS[key];
    const value = Math.round(Math.min(max, Math.max(min, to)) * 100) / 100;
    if (value === this.mix[key]) return;
    this.become({ ...this.mix, [key]: value });
  };
  /** Puts the cuts in the hall recording as given. */
  cut = (to: Cut[]) => this.become({ ...this.mix, 'room.cuts': JSON.stringify(cutsOf({ 'room.cuts': to })) });

  private become(mix: Flat) {
    this.mix = mix;
    this.show({ mix, cuts: cuts(mix), status: 'saving' });
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.sync, 350);
  }

  /**
   * Brings this mix and the file together: first what's new in the file, then what's been moved here. It reads the file
   * right before it writes and does one round at a time, so neither side's changes are lost.
   */
  sync = () => {
    this.work = this.work.then(async () => {
      try {
        const found = await fetch(address, { cache: 'no-store' });
        if (!found.ok) throw new Error('The mix’s file can’t be read.');
        this.takeIn(flat(await found.json()));
        const mine = this.mix;
        const moved = differing(mine, this.saved);
        if (moved.length) {
          await callFunction<typeof saveRoomMix>(meta, 'save-room-mix', { ...mine, 'room.cuts': cuts(mine) });
          for (const key of moved) this.claims.set(key, performance.now() + 2000);
          this.saved = mine;
          window.clearTimeout(this.checkTimer);
          this.checkTimer = window.setTimeout(this.sync, 300 + Math.random() * 600);
        }
        if (this.mix === mine) this.show({ status: 'saved', problem: '' });
      } catch (error) {
        this.show({ status: 'unsaved', problem: error instanceof Error ? error.message : '' });
      }
    });
  };

  /** Whatever you've moved since the file was last read stays where you put it. */
  private takeIn(next: Flat) {
    const now = performance.now();
    for (const [key, until] of this.claims) if (until < now) this.claims.delete(key);
    const mine = new Set([...differing(this.mix, this.saved), ...this.claims.keys()]);
    const news = differing(next, this.saved).filter(key => !mine.has(key));
    this.saved = next;
    if (!news.length) return;
    const merged = { ...this.mix, ...Object.fromEntries(news.map(key => [key, next[key]])) } as Flat;
    this.mix = merged;
    this.show({ mix: merged, cuts: cuts(merged), arrived: new Set(news) });
    window.clearTimeout(this.arrivedTimer);
    this.arrivedTimer = window.setTimeout(() => this.show({ arrived: new Set() }), 5000);
  }
}

export const sharedRoomMix = new SharedRoomMix();
export const useRoomMix = () => useSyncExternalStore(sharedRoomMix.subscribe, sharedRoomMix.now);

// Both imports are taken here, so a change to the file doesn't reload the view or stop what is playing.
if (import.meta.hot) import.meta.hot.accept(['../_sound/room.json', '../_sound/room.json?url'], sharedRoomMix.sync);
