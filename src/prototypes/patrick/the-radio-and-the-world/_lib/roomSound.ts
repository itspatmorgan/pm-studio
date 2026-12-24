// What the gallery sounds like apart from the record: the quiet of a big room, the projector running behind you,
// the needle coming down and lifting, and the keys under your finger. All of it is made here; nothing is recorded.
export class RoomSound {
  private ctx: AudioContext;
  private out: GainNode;
  private whirr: GainNode;
  private noise: AudioBuffer;

  /** Make it inside a press: a browser lets sound begin only then. */
  constructor() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = (this.ctx = new Ctx());
    this.out = ctx.createGain();
    this.out.gain.value = 0.9;
    this.out.connect(ctx.destination);

    const buffer = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate));
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // The room: air moving in a large space, low and barely there.
    const air = this.loop();
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 170;
    const tone = ctx.createGain();
    tone.gain.value = 0;
    tone.gain.setTargetAtTime(0.16, ctx.currentTime, 1.5);
    air.connect(low).connect(tone).connect(this.out);

    // The projector: the film chattering through the gate eighteen times a second, over a motor's hum.
    const gate = this.loop();
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1300;
    band.Q.value = 0.9;
    const chatter = ctx.createGain();
    chatter.gain.value = 0.5;
    const shutter = ctx.createOscillator();
    shutter.type = 'sawtooth';
    shutter.frequency.value = 18;
    const depth = ctx.createGain();
    depth.gain.value = 0.5;
    shutter.connect(depth).connect(chatter.gain);
    const hum = ctx.createOscillator();
    hum.frequency.value = 96;
    const humLevel = ctx.createGain();
    humLevel.gain.value = 0.35;
    this.whirr = ctx.createGain();
    this.whirr.gain.value = 0;
    gate.connect(band).connect(chatter).connect(this.whirr);
    hum.connect(humLevel).connect(this.whirr);
    this.whirr.connect(this.out);
    shutter.start();
    hum.start();
  }

  private loop() {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    source.start(0, Math.random() * 2);
    return source;
  }

  /** A short burst of noise: `at` seconds from now, through a filter, dying away over `fade` seconds. */
  private tick(at: number, level: number, frequency: number, fade: number, type: BiquadFilterType = 'bandpass') {
    const when = this.ctx.currentTime + at;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + fade);
    source.connect(filter).connect(gain).connect(this.out);
    source.start(when, Math.random() * 2, fade + 0.05);
  }

  private thump(at: number, level: number, from: number) {
    const when = this.ctx.currentTime + at;
    const body = this.ctx.createOscillator();
    body.frequency.setValueAtTime(from, when);
    body.frequency.exponentialRampToValueAtTime(from * 0.45, when + 0.16);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.22);
    body.connect(gain).connect(this.out);
    body.start(when);
    body.stop(when + 0.3);
  }

  /** The needle comes down: a soft thump, then the crackle of the run-in groove until the music starts. */
  needle(runIn: number) {
    this.thump(0.05, 0.5, 90);
    this.tick(0.05, 0.25, 2600, 0.06);
    for (let t = 0.15; t < runIn; t += 0.04 + Math.random() * 0.22) this.tick(t, 0.03 + Math.random() * 0.09, 1800 + Math.random() * 3500, 0.012);
    this.tick(0.1, 0.02, 3000, runIn, 'highpass');
  }

  /** The needle lifts: a click, and a small knock as the arm comes to rest. */
  lift() {
    this.tick(0, 0.2, 3200, 0.02);
    this.thump(0.28, 0.18, 140);
  }

  /** A key going down. */
  key() {
    this.tick(0, 0.22, 2100, 0.018);
    this.thump(0, 0.1, 190);
  }

  /** The projector starts up, or runs down. */
  projector(on: boolean) {
    this.whirr.gain.setTargetAtTime(on ? 0.032 : 0, this.ctx.currentTime, on ? 0.5 : 0.25);
  }

  dispose() {
    void this.ctx.close();
  }
}
