// A record played once through, from beginning to end. It is streamed from its file, so a whole song costs a phone very
// little. When its mixing desk is opened, its separate instruments (_lib/parts.ts) take over from the file where it is.
import type { DeskSpec } from '../_data/records';
import { Parts } from './parts';

/** How long before its end a record is said to be nearing it, and over how long its very last moment is let down, in seconds. */
const NEAR = 6;
const LAST = 1.4;

export class Turntable {
  private el: HTMLAudioElement;
  private lean: StereoPannerNode;
  /** The song's own file, silent once its instruments have taken over. */
  private needle: GainNode;
  /** Whether the needle is on the record: everything that comes in or goes out does it here. */
  private arm: GainNode;
  private out: GainNode;
  private gain: number;
  private gone = false;
  private on: { ended(): void; nearing(near: boolean): void };
  private seconds: number;
  private parts: Parts | null = null;
  private apart: Promise<void> | null = null;
  private watch = 0;
  private resting = 0;
  private near = false;
  private fading = false;
  /** On the platter and going round, or held where it is. */
  playing = false;
  held = false;

  /**
   * Make it inside the press that puts the record on. `nearing` is told when the last few seconds begin, so that the
   * room can start to come back under them, and `ended` is called when the last note has gone.
   */
  constructor(into: AudioNode, src: string, gain: number, seconds: number, on: { ended(): void; nearing(near: boolean): void }) {
    const ctx = into.context as AudioContext;
    this.gain = gain;
    this.on = on;
    this.seconds = seconds;
    this.el = new Audio(src);
    this.el.preload = 'auto';
    this.needle = ctx.createGain();
    this.needle.gain.value = 0;
    this.lean = ctx.createStereoPanner();
    this.arm = ctx.createGain();
    this.out = ctx.createGain();
    ctx.createMediaElementSource(this.el).connect(this.needle).connect(this.lean).connect(this.arm).connect(this.out).connect(into);
    this.el.addEventListener('ended', () => this.playing && !this.parts?.going && on.ended());
  }

  /** Raises or lowers the sound, over about three times `glide` seconds. */
  private ride(to: number, glide: number) {
    const now = this.arm.context.currentTime;
    this.arm.gain.cancelScheduledValues(now);
    this.arm.gain.setTargetAtTime(to, now, glide);
  }

  private follow() {
    if (!this.playing || this.held) return;
    const left = this.seconds - this.time();
    const near = left < NEAR;
    if (near !== this.near) this.on.nearing((this.near = near));
    // Whatever is still ringing when the file stops is let down rather than cut off.
    if (left < LAST !== this.fading) {
      this.fading = left < LAST;
      this.ride(this.fading ? 0 : 1, this.fading ? LAST / 4 : 0.03);
    }
    if (this.parts?.going && left <= 0) this.on.ended();
  }

  /** Hands the song over to its separate instruments, which `level` can then turn up and down. */
  takeApart(spec: DeskSpec, levels: Record<string, number>) {
    this.apart ??= this.swap(spec, levels).catch(error => {
      this.apart = null;
      throw error;
    });
    return this.apart;
  }

  private async swap(spec: DeskSpec, levels: Record<string, number>) {
    const parts = new Parts(this.needle.context as AudioContext, spec);
    for (const { id } of spec.channels) parts.level(id, levels[id] ?? 1);
    await parts.load();
    if (this.gone) return;
    parts.out.connect(this.lean);
    this.parts = parts;
    if (this.playing && !this.held && (await parts.start(() => this.el.currentTime))) this.quiet();
  }

  /** The file falls silent, and stops once nobody can hear that it has. */
  private quiet() {
    const now = this.needle.context.currentTime;
    this.needle.gain.cancelScheduledValues(now);
    this.needle.gain.setTargetAtTime(0, now + 0.06, 0.008);
    window.setTimeout(() => this.el.pause(), 160);
  }

  level(id: string, to: number) {
    this.parts?.level(id, to);
  }

  /** Has it ready at its first note. A phone lets it play later only if it was played, silently, in the press itself. */
  async load() {
    await this.el.play();
    this.el.pause();
    this.el.currentTime = 0;
  }

  /** The needle comes down. */
  async start() {
    if (this.gone) return;
    // Open before the first note comes, so that nothing of it is lost.
    this.needle.gain.value = 1;
    await this.el.play();
    if (this.gone) return;
    this.playing = true;
    this.watch = window.setInterval(() => this.follow(), 200);
    if (this.parts && (await this.parts.start(() => this.el.currentTime))) this.quiet();
  }

  /** Holds it where it is, or lets it go on from there. */
  hold(still: boolean) {
    if (!this.playing || this.held === still) return;
    this.held = still;
    window.clearTimeout(this.resting);
    this.ride(still || this.fading ? 0 : 1, still ? 0.09 : 0.06);
    if (still) {
      // It runs on for a moment under the fade, and then stops.
      this.resting = window.setTimeout(() => {
        if (this.parts?.going) {
          this.el.currentTime = this.parts.time();
          this.parts.stop();
        }
        if (this.parts) this.needle.gain.value = 0;
        this.el.pause();
      }, 450);
    } else if (this.parts) {
      if (!this.parts.going) void this.parts.start(() => this.el.currentTime).then(on => on && this.quiet());
    } else if (this.el.paused) void this.el.play();
  }

  /** Puts the needle down somewhere else, in seconds. */
  seek(to: number) {
    if (!this.playing) return;
    this.el.currentTime = to;
    if (this.parts && !this.held) void this.parts.start(() => to);
  }

  time() {
    return !this.playing ? 0 : this.parts?.going ? this.parts.time() : this.el.currentTime;
  }

  volume(level: number) {
    this.out.gain.setTargetAtTime(this.gain * 0.85 * level * level * 1.6, this.out.context.currentTime, 0.05);
  }

  /** Where it is heard from, as you turn your head. */
  pan(to: number) {
    this.lean.pan.setTargetAtTime(to, this.lean.context.currentTime, 0.12);
  }

  /** Lifts the needle and takes the record away, fading over about `seconds`. What the room gives back rings on after it. */
  dispose(seconds = 1.2) {
    this.gone = true;
    this.playing = false;
    window.clearInterval(this.watch);
    window.clearTimeout(this.resting);
    this.ride(0, seconds / 4);
    window.setTimeout(
      () => {
        this.parts?.dispose();
        this.el.pause();
        this.el.removeAttribute('src');
        this.el.load();
        this.out.disconnect();
      },
      seconds * 1000 + 400,
    );
  }
}
