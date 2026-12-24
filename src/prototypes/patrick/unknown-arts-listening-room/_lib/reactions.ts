// What the room does when it is touched. Everything here is moved by a hand and then settles by itself: nothing starts
// without one, and nothing makes a sound, so the record is still the only thing heard. Only light, shadow and water
// answer: the room is a photograph, and stretching it to move a cushion or a leaf bends whatever is behind.
// Places are given in the photograph, 0 to 1 across and down.
import type { Disc } from '../_records/record';

type Seen = { u: number; v: number } | null;
type Room = Disc['light'] | null;
const TALL = 9 / 16;

const most = (x: number, by: number) => Math.max(-by, Math.min(by, x));

export class Reactions {
  /** The hanging mobile: how far its arms and its lower pieces have been turned, and how fast they are going. */
  mobile = { a: 0, b: 0, speedA: 0, speedB: 0 };
  /** Rings on the water, the newest over the oldest. */
  drops = Array.from({ length: 4 }, () => ({ u: 0, v: 0, age: 9, force: 0 }));
  hand = { u: 0, v: 0, here: 0, want: 0 };
  wake = { u: 0, v: 0 };
  /** The candles, 1 burning to 0 out. */
  lit = 1;
  private burning = true;
  private last: { u: number; v: number; when: number } | null = null;
  private lastDrop = { u: 0, v: 0, when: 0 };
  private knocked = -9;
  private clock = 0;

  /** A hand moving over the room. */
  brush(seen: Seen, room: Room, when: number) {
    if (!seen) return this.leave();
    const was = this.last;
    this.last = { ...seen, when };
    Object.assign(this.hand, seen, { want: 1 });
    if (!was || when - was.when > 120) return;
    const du = seen.u - was.u;
    const dv = seen.v - was.v;
    this.wake.u = most(this.wake.u + du * 1.5, 0.09);
    this.wake.v = most(this.wake.v + dv * 1.5 * TALL, 0.09);
    if (room === 'sun' && seen.u > 0.2 && seen.u < 0.48 && seen.v > 0.14 && seen.v < 0.5) {
      this.mobile.speedA = most(this.mobile.speedA + du * 9, 2.2);
      this.mobile.speedB = most(this.mobile.speedB + du * 20, 5);
    }
    if (room === 'water' && Math.hypot(seen.u - this.lastDrop.u, (seen.v - this.lastDrop.v) * TALL) > 0.045 && when - this.lastDrop.when > 260) this.drop(seen, 0.45, when);
  }

  /** A hand pressing on something. */
  press(seen: Seen, room: Room) {
    if (!seen) return;
    if (room === 'water') this.drop(seen, 1, performance.now());
    if (room === 'blinds' && seen.u > 0.866 && seen.u < 0.9 && seen.v > 0.2 && seen.v < 0.75) this.knocked = this.clock;
  }

  leave() {
    this.hand.want = 0;
    this.last = null;
  }

  /** Puts the candles out, or lights them again. */
  snuff() {
    this.burning = !this.burning;
  }

  /** The neon outside the window: a knock on the glass makes the tube catch. */
  neon(clock: number) {
    this.clock = clock;
    const since = clock - this.knocked;
    return since > 1.3 ? 1 : since < 0.12 ? 0.15 : 0.35 + 0.65 * Math.round(Math.abs(Math.sin(since * 17) * Math.sin(since * 7.3 + 1)));
  }

  private drop(at: { u: number; v: number }, force: number, when: number) {
    Object.assign(this.drops.reduce((old, drop) => (drop.age > old.age ? drop : old)), at, { age: 0, force });
    this.lastDrop = { ...at, when };
  }

  settle(dt: number, calm: boolean) {
    const { mobile } = this;
    // It hangs on a thread: it turns freely for a while, and the thread slowly brings it back.
    mobile.speedA += (-mobile.a * 0.5 - mobile.speedA * (calm ? 3 : 0.42)) * dt;
    mobile.speedB += (-mobile.b * 0.12 - mobile.speedB * (calm ? 3 : 0.3)) * dt;
    mobile.a += mobile.speedA * dt;
    mobile.b += mobile.speedB * dt;
    for (const drop of this.drops) drop.age += dt;
    this.hand.here += (this.hand.want - this.hand.here) * (1 - Math.exp(-dt * 3));
    this.wake.u *= Math.exp(-dt * 1.6);
    this.wake.v *= Math.exp(-dt * 1.6);
    this.lit += ((this.burning ? 1 : 0) - this.lit) * (1 - Math.exp(-dt * (this.burning ? 2.2 : 7)));
  }
}
