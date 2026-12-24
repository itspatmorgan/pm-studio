// A record played once through, from beginning to end. It is streamed from its file, so a whole song costs a phone very
// little; a record that has to be taken apart into its stems is played by _lib/stems.ts instead.
export class Turntable {
  private el: HTMLAudioElement;
  private lean: StereoPannerNode;
  private needle: GainNode;
  private out: GainNode;
  private gain: number;
  private gone = false;
  playing = false;

  /** Make it inside the press that puts the record on. `ended` is called when the last note has gone. */
  constructor(into: AudioNode, src: string, gain: number, ended: () => void) {
    const ctx = into.context as AudioContext;
    this.gain = gain;
    this.el = new Audio(src);
    this.el.preload = 'auto';
    this.needle = ctx.createGain();
    this.needle.gain.value = 0;
    this.lean = ctx.createStereoPanner();
    this.out = ctx.createGain();
    ctx.createMediaElementSource(this.el).connect(this.needle).connect(this.lean).connect(this.out).connect(into);
    this.el.addEventListener('ended', () => this.playing && ended());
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

  /** Puts the needle down somewhere else, in seconds. */
  seek(to: number) {
    if (this.playing) this.el.currentTime = to;
  }

  time() {
    return this.playing ? this.el.currentTime : 0;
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
