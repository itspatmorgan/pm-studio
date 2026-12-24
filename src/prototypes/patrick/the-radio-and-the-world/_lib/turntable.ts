// A record played once through, from beginning to end. It is streamed from its file, so a whole song costs a phone very
// little. When its mixing desk is opened, its separate instruments (_lib/parts.ts) take over from the file where it is.
import type { DeskSpec } from '../_data/records';
import { Parts } from './parts';

export class Turntable {
  private el: HTMLAudioElement;
  private lean: StereoPannerNode;
  private needle: GainNode;
  private out: GainNode;
  private gain: number;
  private gone = false;
  private ended: () => void;
  private seconds = Infinity;
  private parts: Parts | null = null;
  private apart: Promise<void> | null = null;
  private watch = 0;
  /** On the platter and going round, or held where it is. */
  playing = false;
  held = false;

  /** Make it inside the press that puts the record on. `ended` is called when the last note has gone. */
  constructor(into: AudioNode, src: string, gain: number, ended: () => void) {
    const ctx = into.context as AudioContext;
    this.gain = gain;
    this.ended = ended;
    this.el = new Audio(src);
    this.el.preload = 'auto';
    this.needle = ctx.createGain();
    this.needle.gain.value = 0;
    this.lean = ctx.createStereoPanner();
    this.out = ctx.createGain();
    ctx.createMediaElementSource(this.el).connect(this.needle).connect(this.lean).connect(this.out).connect(into);
    this.el.addEventListener('ended', () => this.playing && !this.parts?.going && ended());
  }

  /** Hands the song over to its separate instruments, which `level` can then turn up and down. */
  takeApart(spec: DeskSpec, seconds: number, levels: Record<string, number>) {
    this.apart ??= this.swap(spec, seconds, levels).catch(error => {
      this.apart = null;
      throw error;
    });
    return this.apart;
  }

  private async swap(spec: DeskSpec, seconds: number, levels: Record<string, number>) {
    const parts = new Parts(this.needle.context as AudioContext, spec);
    for (const { id } of spec.channels) parts.level(id, levels[id] ?? 1);
    await parts.load();
    if (this.gone) return;
    parts.out.connect(this.lean);
    this.seconds = seconds;
    this.parts = parts;
    if (this.held) return;
    if (!(await parts.start(() => this.el.currentTime))) return;
    this.quiet();
    this.watch = window.setInterval(() => this.playing && !this.held && this.time() >= this.seconds && this.ended(), 200);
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

  /** Sets it turning, silently: a phone allows that only from the press itself. */
  async load() {
    await this.el.play();
  }

  start() {
    if (this.gone) return;
    this.el.currentTime = 0;
    this.needle.gain.setTargetAtTime(1, this.needle.context.currentTime, 0.008);
    this.playing = true;
  }

  /** Holds it where it is, or lets it go on from there. */
  hold(still: boolean) {
    if (!this.playing || this.held === still) return;
    this.held = still;
    if (this.parts) {
      if (still) {
        this.el.currentTime = this.time();
        this.parts.stop();
      } else void this.parts.start(() => this.el.currentTime);
      if (!this.watch) this.watch = window.setInterval(() => this.playing && !this.held && this.time() >= this.seconds && this.ended(), 200);
      this.el.pause();
      this.needle.gain.value = 0;
      return;
    }
    const now = this.needle.context.currentTime;
    this.needle.gain.cancelScheduledValues(now);
    this.needle.gain.setTargetAtTime(still ? 0 : 1, now, still ? 0.03 : 0.02);
    if (!still) void this.el.play();
    else window.setTimeout(() => this.held && this.el.pause(), 140);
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

  dispose() {
    this.gone = true;
    this.playing = false;
    window.clearInterval(this.watch);
    this.parts?.dispose();
    this.needle.gain.cancelScheduledValues(0);
    this.needle.gain.setTargetAtTime(0, this.needle.context.currentTime, 0.05);
    window.setTimeout(() => {
      this.el.pause();
      this.el.removeAttribute('src');
      this.el.load();
      this.out.disconnect();
    }, 500);
  }
}
