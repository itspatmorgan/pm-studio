// The sound of the room before any record is on: people in a museum hall, far off. It is a real recording, played into
// the room's reverb and echo (space.ts), and it moves to the back of the room when the music begins: quieter, duller,
// and still there. Which part of the recording is used and every amount come from the room's mix (_sound/room.json),
// so what the Sound Board shows is what is heard.
import { gain, kept, type Cut, type RoomMix } from './roomMix';
import type { Space } from './space';

/** Long enough that a join in the recording never clicks. */
const JOIN = 0.03;

export class Murmur {
  private ctx: BaseAudioContext;
  private feed: GainNode;
  private low: BiquadFilterNode;
  private high: BiquadFilterNode;
  /** How loud it is, as the mix says. */
  private level: GainNode;
  /** How far back it is: up before a record, down and duller under one. */
  private presence: GainNode;
  private far: BiquadFilterNode;
  /** For listening on the board: off when its track is muted. Not part of the mix. */
  private heard: GainNode;
  private dry: GainNode;
  private wash: GainNode;
  private echo: GainNode;
  private meterNode: AnalyserNode;
  private samples = new Float32Array(1024);
  private mix: RoomMix;
  private cuts: Cut[];
  private edit = '';
  private here = false;
  private started = false;
  private full?: AudioBuffer;
  private playing?: { source: AudioBufferSourceNode; fade: GainNode; at: number; from: number; length: number };
  /** The whole recording, once it has arrived, for whoever wants to draw it. */
  readonly loaded: Promise<AudioBuffer>;

  constructor(space: Space, src: string, mix: RoomMix, cuts: Cut[]) {
    const ctx = (this.ctx = space.ctx);
    this.mix = mix;
    this.cuts = cuts;
    this.feed = ctx.createGain();
    this.low = ctx.createBiquadFilter();
    this.low.type = 'highpass';
    this.high = ctx.createBiquadFilter();
    this.high.type = 'lowpass';
    this.level = ctx.createGain();
    this.presence = ctx.createGain();
    this.presence.gain.value = 0;
    this.far = ctx.createBiquadFilter();
    this.far.type = 'lowpass';
    this.far.frequency.value = 20000;
    this.heard = ctx.createGain();
    this.dry = ctx.createGain();
    this.wash = ctx.createGain();
    this.echo = ctx.createGain();
    this.meterNode = ctx.createAnalyser();
    this.meterNode.fftSize = 1024;

    const out = this.feed.connect(this.low).connect(this.high).connect(this.level).connect(this.presence).connect(this.far).connect(this.heard);
    // A little of it straight, most of it off the walls. It fades before it reaches them, so the walls ring on.
    out.connect(this.dry).connect(space.direct);
    out.connect(this.wash).connect(space.reverb);
    out.connect(this.echo).connect(space.echo);
    out.connect(this.meterNode);

    this.shape(mix, cuts, 0);
    this.loaded = fetch(src)
      .then(found => found.arrayBuffer())
      .then(data => ctx.decodeAudioData(data))
      .then(buffer => {
        this.full = buffer;
        if (this.started) this.run(0);
        return buffer;
      });
    this.loaded.catch(() => {});
  }

  /** The recording as it is played: the kept stretches end to end, each join eased so it doesn't click. */
  private cutUp() {
    const full = this.full!;
    const parts = kept(this.mix, this.cuts).map(([a, b]) => [Math.floor(a * full.sampleRate), Math.min(full.length, Math.floor(b * full.sampleRate))] as const);
    const length = Math.max(1, parts.reduce((sum, [a, b]) => sum + (b - a), 0));
    const out = this.ctx.createBuffer(full.numberOfChannels, length, full.sampleRate);
    const ease = Math.floor(JOIN * full.sampleRate);
    for (let side = 0; side < full.numberOfChannels; side++) {
      const from = full.getChannelData(side);
      const into = out.getChannelData(side);
      let at = 0;
      for (const [a, b] of parts) {
        into.set(from.subarray(a, b), at);
        const n = b - a;
        for (let i = 0; i < Math.min(ease, n / 2); i++) {
          into[at + i]! *= i / ease;
          into[at + n - 1 - i]! *= i / ease;
        }
        at += n;
      }
    }
    return out;
  }

  /** Plays the recording round and round from `from` seconds into what is kept. */
  private run(from: number) {
    if (!this.full) return;
    const now = this.ctx.currentTime;
    const was = this.playing;
    if (was) {
      was.fade.gain.setTargetAtTime(0, now, 0.03);
      was.source.stop(now + 0.25);
    }
    const buffer = this.cutUp();
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const fade = this.ctx.createGain();
    fade.gain.value = 0;
    fade.gain.setTargetAtTime(1, now, 0.03);
    source.connect(fade).connect(this.feed);
    const offset = ((from % buffer.duration) + buffer.duration) % buffer.duration;
    source.start(now, offset);
    this.playing = { source, fade, at: now, from: offset, length: buffer.duration };
  }

  /** Where it is in what is kept of the recording, in seconds, and how long that is. */
  place() {
    const p = this.playing;
    return p ? { at: (p.from + this.ctx.currentTime - p.at) % p.length, length: p.length } : null;
  }

  /** Sets everything as the mix says. */
  shape(mix: RoomMix, cuts: Cut[], glide = 0.05) {
    this.mix = mix;
    this.cuts = cuts;
    const now = this.ctx.currentTime;
    const to = (param: AudioParam, value: number) => (glide ? param.setTargetAtTime(value, now, glide) : param.setValueAtTime(value, now));
    to(this.low.frequency, mix['room.lowCut']);
    to(this.high.frequency, mix['room.highCut']);
    to(this.dry.gain, mix['room.direct'] / 100);
    to(this.wash.gain, mix['reverb.amount'] / 100);
    to(this.echo.gain, mix['echo.amount'] / 100);
    to(this.level.gain, gain(mix['room.level']));
    const edit = JSON.stringify([mix['room.from'], mix['room.to'], cuts]);
    if (edit !== this.edit) {
      const first = !this.edit;
      this.edit = edit;
      if (!first && this.started) this.run(0);
    }
    if (!this.here && this.started) this.putAt(mix['handover.under'] / 100, mix['handover.dull'], Math.max(glide, (this.moved - now) / 3));
  }

  private moved = 0;
  private putAt(level: number, top: number, glide: number) {
    const now = this.ctx.currentTime;
    this.presence.gain.setTargetAtTime(level, now, glide);
    this.far.frequency.setTargetAtTime(top, now, glide);
  }

  /** Bring the room's sound forward, or let it move back for a record, as slowly as the mix says. `atOnce` skips the fade. */
  present(here: boolean, atOnce = false) {
    this.here = here;
    if (!this.started) {
      this.started = true;
      this.run(0);
    }
    const seconds = atOnce ? 0.06 : this.mix[here ? 'handover.fadeIn' : 'handover.fadeOut'];
    this.moved = this.ctx.currentTime + seconds;
    this.putAt(here ? 1 : this.mix['handover.under'] / 100, here ? 20000 : this.mix['handover.dull'], seconds / 3);
  }

  /** Starts it again from `from` seconds into what is kept. */
  seek(from: number) {
    this.started = true;
    this.run(from);
  }

  /** Silence, at once. */
  hush() {
    this.here = false;
    this.started = false;
    const now = this.ctx.currentTime;
    this.presence.gain.cancelScheduledValues(now);
    this.presence.gain.setTargetAtTime(0, now, 0.03);
    this.playing?.source.stop(now + 0.3);
    this.playing = undefined;
  }

  /** Whether it can be heard, for a mute or solo on the board. */
  listen(on: boolean) {
    this.heard.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.02);
  }

  /** How loud it is right now, in dB. */
  meter() {
    this.meterNode.getFloatTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) sum += sample * sample;
    return Math.max(-90, 20 * Math.log10(Math.sqrt(sum / this.samples.length) + 1e-9));
  }

  dispose() {
    this.playing?.source.stop();
    this.playing = undefined;
    this.heard.disconnect();
  }
}
