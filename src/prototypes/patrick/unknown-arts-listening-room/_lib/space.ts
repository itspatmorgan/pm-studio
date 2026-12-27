// The room itself, as something to play sound into. There is one of it: the people in the hall and the record on the
// wall are heard through the same reverb and the same echo, which is what puts them in the same place. It stays when
// either of them goes, so what was playing rings on in it.
import type { RoomMix } from './roomMix';

/**
 * Early reflections: when the first few surfaces answer, in seconds, how strongly, and on which side. The room is
 * treated, with slats, wool panels, a curtain and rugs, so they come back few and faint: enough to tell you that the
 * walls are near, not enough to hear them.
 */
const WALLS: [number, number, number][] = [
  [0.007, 0.5, 0],
  [0.011, 0.42, 1],
  [0.016, 0.3, 1],
  [0.023, 0.22, 0],
  [0.031, 0.14, 1],
];

/** What this room answers a clap with: a few soft walls first, then a short wash that dulls as it dies away. */
function answer(ctx: BaseAudioContext, seconds: number) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const out = ctx.createBuffer(2, length, rate);
  for (let side = 0; side < 2; side++) {
    const data = out.getChannelData(side);
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      data[i] = (Math.random() * 2 - 1) * 0.5 * Math.min(1, t / 0.012) * 10 ** ((-3 * t) / seconds);
    }
    for (const [at, strength, near] of WALLS) data[Math.floor(at * rate)]! += strength * 6 * (near === side ? 1 : 0.45);
    // Wool and felt take the top off everything, the walls' first answers included, and more of it each time round.
    let held = 0;
    for (let i = 0; i < length; i++) {
      const cutoff = 1000 + 4600 * Math.exp((-4 * i) / rate / seconds);
      held += (1 - Math.exp((-2 * Math.PI * cutoff) / rate)) * (data[i]! - held);
      data[i] = held;
    }
  }
  return out;
}

/** Somewhere vast and stone: it swells before it falls away, over about `seconds`, and takes longest over the low notes. */
function cavern(ctx: BaseAudioContext, seconds = 6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const out = ctx.createBuffer(2, length, rate);
  for (let side = 0; side < 2; side++) {
    const data = out.getChannelData(side);
    let held = 0;
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const cutoff = 900 + 5200 * Math.exp((-5.4 * t) / seconds);
      held += (1 - Math.exp((-2 * Math.PI * cutoff) / rate)) * ((Math.random() * 2 - 1) * Math.min(1, t / 0.09) * 10 ** ((-3 * t) / seconds) - held);
      data[i] = held;
    }
  }
  return out;
}

export class Space {
  readonly ctx: BaseAudioContext;
  /** What is heard straight, without the room. */
  readonly direct: GainNode;
  readonly reverb: GainNode;
  readonly echo: GainNode;
  private room: ConvolverNode;
  private air: BiquadFilterNode;
  private late: DelayNode;
  private dull: BiquadFilterNode;
  private again: GainNode;
  private size = 0;

  constructor(ctx: BaseAudioContext, mix: RoomMix) {
    this.ctx = ctx;
    this.direct = ctx.createGain();
    this.reverb = ctx.createGain();
    this.echo = ctx.createGain();
    this.room = ctx.createConvolver();
    this.air = ctx.createBiquadFilter();
    this.air.type = 'lowpass';
    this.late = ctx.createDelay(1);
    this.dull = ctx.createBiquadFilter();
    this.dull.type = 'lowpass';
    this.again = ctx.createGain();
    const rings = ctx.createGain();
    rings.gain.value = 0.6;

    this.direct.connect(ctx.destination);
    this.reverb.connect(this.room).connect(this.air).connect(ctx.destination);
    // Off the far wall: once, then fainter and duller each time. The echoes ring in the room too.
    this.echo.connect(this.late).connect(this.dull).connect(this.again).connect(this.late);
    this.dull.connect(ctx.destination);
    this.dull.connect(rings).connect(this.room);
    this.shape(mix, 0);
  }

  shape(mix: RoomMix, glide = 0.05) {
    const now = this.ctx.currentTime;
    const to = (param: AudioParam, value: number) => (glide ? param.setTargetAtTime(value, now, glide) : param.setValueAtTime(value, now));
    to(this.air.frequency, mix['reverb.tone']);
    to(this.late.delayTime, mix['echo.time'] / 1000);
    to(this.again.gain, mix['echo.repeats'] / 100);
    to(this.dull.frequency, mix['echo.tone']);
    if (mix['reverb.size'] !== this.size) {
      this.size = mix['reverb.size'];
      this.room.buffer = answer(this.ctx, this.size);
    }
  }
}

/** The record's place in the room: heard across it at first, mostly as the room gives it back, then coming nearer. */
export class Speakers {
  /** Play the record into this. */
  readonly input: GainNode;
  private top: BiquadFilterNode;
  private near: GainNode;
  private wash: GainNode;
  private echo: GainNode;
  private space: Space;
  /** The walls moved back: how much is heard from a far larger room, and how far the player steps away as it is. */
  private vast: GainNode;
  private front: GainNode;
  private far: ConvolverNode;
  /** What the last notes of a record ring on in, if they are to ring on. */
  private last: GainNode;
  private after: ConvolverNode;
  /** The walls closed in: the two sides draw together, and the top goes as it does behind a shut door. */
  private sides: GainNode;
  private shut: BiquadFilterNode;
  /** When it will have finished coming forward. */
  private there = 0;

  constructor(space: Space, mix: RoomMix) {
    const ctx = (this.space = space).ctx;
    this.input = ctx.createGain();
    this.top = ctx.createBiquadFilter();
    this.top.type = 'lowpass';
    this.near = ctx.createGain();
    this.wash = ctx.createGain();
    this.echo = ctx.createGain();
    // The bass stays out of the reverb, where it would only turn to mud.
    const thin = ctx.createBiquadFilter();
    thin.type = 'highpass';
    thin.frequency.value = 160;
    this.vast = ctx.createGain();
    this.vast.gain.value = 0;
    this.last = ctx.createGain();
    this.last.gain.value = 0;
    this.after = ctx.createConvolver();
    this.front = ctx.createGain();
    this.far = ctx.createConvolver();
    this.shut = ctx.createBiquadFilter();
    this.shut.type = 'lowpass';
    this.shut.frequency.value = 20000;
    this.sides = ctx.createGain();
    const apart = ctx.createChannelSplitter(2);
    const together = ctx.createChannelMerger(2);
    const middle = ctx.createGain();
    // What both sides share goes straight on; what they differ by goes through `sides`.
    const flip = ctx.createGain();
    middle.gain.value = 0.5;
    this.sides.gain.value = 0.5;
    flip.gain.value = -1;
    const less = ctx.createGain();
    less.gain.value = -1;
    for (const node of [middle, this.sides, flip, less]) {
      node.channelCount = 1;
      node.channelCountMode = 'explicit';
    }
    apart.connect(middle, 0);
    apart.connect(middle, 1);
    apart.connect(this.sides, 0);
    apart.connect(flip, 1).connect(this.sides);
    middle.connect(together, 0, 0);
    middle.connect(together, 0, 1);
    this.sides.connect(together, 0, 0);
    this.sides.connect(less).connect(together, 0, 1);
    this.shut.connect(apart);
    this.input.channelCount = 2;
    this.input.channelCountMode = 'explicit';
    together.connect(this.top).connect(this.near).connect(this.front).connect(space.direct);
    this.input.connect(this.shut);
    this.input.connect(thin);
    thin.connect(this.wash).connect(space.reverb);
    thin.connect(this.echo).connect(space.echo);
    thin.connect(this.vast).connect(this.far).connect(ctx.destination);
    thin.connect(this.last).connect(this.after).connect(ctx.destination);
    this.settle(mix);
  }

  private to(mix: RoomMix, glide: number) {
    const now = this.space.ctx.currentTime;
    for (const [param, value] of [
      [this.top.frequency, 20000],
      [this.near.gain, mix['music.direct'] / 100],
      [this.wash.gain, mix['music.reverb'] / 100],
      [this.echo.gain, mix['music.echo'] / 100],
    ] as const)
      param.setTargetAtTime(value, now, glide);
  }

  /** Moves the walls. `near` closes them in, from 1 as they are to 0. `far` moves them back, from 0 to a cavern at 1. */
  open({ near, far: wide }: { near: number; far: number }) {
    if (wide > 0) this.far.buffer ??= cavern(this.space.ctx);
    const now = this.space.ctx.currentTime;
    this.vast.gain.setTargetAtTime(0.8 * wide ** 0.9, now, 0.08);
    this.sides.gain.setTargetAtTime(0.5 * near, now, 0.08);
    this.shut.frequency.setTargetAtTime(650 * (20000 / 650) ** near, now, 0.08);
    this.front.gain.setTargetAtTime(1 - 0.5 * wide, now, 0.08);
  }

  /** Lets what is played from now on ring for longer than it was recorded to, or stops doing so. What is ringing already goes on. */
  linger(on: boolean) {
    if (on) this.after.buffer ??= cavern(this.space.ctx, 9);
    this.last.gain.setTargetAtTime(on ? 0.6 : 0, this.space.ctx.currentTime, on ? 1 : 0.2);
  }

  /** The needle comes down across the room, and the music comes forward from there. */
  arrive(mix: RoomMix) {
    const now = this.space.ctx.currentTime;
    const first = mix['music.first'] / 100;
    const set = (param: AudioParam, value: number) => param.cancelScheduledValues(now).setValueAtTime(value, now);
    set(this.top.frequency, 1200 * (20000 / 1200) ** first);
    set(this.near.gain, (mix['music.direct'] / 100) * first);
    // Further off, it is quieter, and what there is of it is mostly the room.
    const faint = 0.45 + 0.55 * first;
    set(this.wash.gain, (mix['music.reverb'] / 100) * faint);
    set(this.echo.gain, (mix['music.echo'] / 100) * faint);
    this.there = now + mix['music.arrive'];
    this.to(mix, mix['music.arrive'] / 3);
  }

  /** Already forward: for starting in the middle of the song. */
  settle(mix: RoomMix) {
    this.there = 0;
    this.to(mix, 0.01);
  }

  /** Follows a change in the mix, without hurrying a record that is still coming forward. */
  shape(mix: RoomMix) {
    this.to(mix, Math.max(0.05, (this.there - this.space.ctx.currentTime) / 3));
  }
}
