// Everything heard in the Listening Room: one room, the people in it, and a record that is played into it. The Gallery
// and the Sound Board both use this, so what is tuned on one is what is heard in the other.
import type { Cut, RoomMix } from './roomMix';
import { Murmur } from './murmur';
import { Space, Speakers } from './space';
import { Stems, readStems } from './stems';

export class Listening {
  private live: AudioContext;
  private space: Space;
  readonly speakers: Speakers;
  readonly murmur: Murmur;

  /** Make it inside a press: a browser lets sound begin only then. */
  constructor(hall: string, mix: RoomMix, cuts: Cut[]) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.live = new Ctx();
    this.space = new Space(this.live, mix);
    this.speakers = new Speakers(this.space, mix);
    this.murmur = new Murmur(this.space, hall, mix, cuts);
    // The record is read now, so that it starts when it's put on, and the hall never fades into a silence.
    readStems().catch(() => {});
    this.wake();
  }

  wake() {
    if (this.live.state === 'suspended') void this.live.resume();
  }

  /** A record to play through the speakers on the wall. */
  record() {
    return new Stems(this.speakers.input);
  }

  shape(mix: RoomMix, cuts: Cut[]) {
    this.space.shape(mix);
    this.speakers.shape(mix);
    this.murmur.shape(mix, cuts);
  }

  dispose() {
    this.murmur.dispose();
    if (this.live.state !== 'closed') void this.live.close();
  }
}
