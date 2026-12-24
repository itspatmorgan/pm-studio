// The sound of the room before any record is on: people in a museum hall, far off. It is a real recording, played into
// a reverb with an echo so that it sits in this room, and it gives way when the music begins. Which part of the
// recording is used and every amount come from the room's mix (_sound/room.json), so what the Sound Board shows is
// what is heard.
import { gain, kept, type Cut, type RoomMix } from './roomMix';

/** Long enough that a join in the recording never clicks. */
const JOIN = 0.03;

export class Murmur {
  private ctx: AudioContext;
  private feed: GainNode;
  private low: BiquadFilterNode;
  private high: BiquadFilterNode;
  private dry: GainNode;
  private room: ConvolverNode;
  private wet: GainNode;
  private echo: DelayNode;
  private dull: BiquadFilterNode;
  private again: GainNode;
  private far: GainNode;
  /** How loud the whole of it is, as the mix says. */
  private level: GainNode;
  /** Whether it is here at all: up before a record, down under one. */
  private presence: GainNode;
  /** For listening on the board: off when its track is muted. Not part of the mix. */
  private heard: GainNode;
  private meterNode: AnalyserNode;
  private samples = new Float32Array(1024);
  private size = 0;
  private mix: RoomMix;
  private cuts: Cut[];
  private edit = '';
  private here = false;
  private started = false;
  private full?: AudioBuffer;
  private playing?: { source: AudioBufferSourceNode; fade: GainNode; at: number; from: number; length: number };
  /** The whole recording, once it has arrived, for whoever wants to draw it. */
  readonly loaded: Promise<AudioBuffer>;

  /** Make it inside a press: a browser lets sound begin only then. */
  constructor(src: string, mix: RoomMix, cuts: Cut[]) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = (this.ctx = new Ctx());
    this.mix = mix;
    this.cuts = cuts;

    this.feed = ctx.createGain();
    this.low = ctx.createBiquadFilter();
    this.low.type = 'highpass';
    this.high = ctx.createBiquadFilter();
    this.high.type = 'lowpass';
    this.dry = ctx.createGain();
    this.room = ctx.createConvolver();
    this.wet = ctx.createGain();
    this.echo = ctx.createDelay(1);
    this.dull = ctx.createBiquadFilter();
    this.dull.type = 'lowpass';
    this.again = ctx.createGain();
    this.far = ctx.createGain();
    this.level = ctx.createGain();
    this.presence = ctx.createGain();
    this.presence.gain.value = 0;
    this.heard = ctx.createGain();
    this.meterNode = ctx.createAnalyser();
    this.meterNode.fftSize = 1024;

    const shaped = this.feed.connect(this.low).connect(this.high);
    // A little of it straight, most of it off the walls.
    shaped.connect(this.dry).connect(this.level);
    shaped.connect(this.room).connect(this.wet).connect(this.level);
    // An echo off the far wall: once, clearly, then fainter and duller each time. The echoes ring in the room too.
    shaped.connect(this.echo).connect(this.dull).connect(this.again).connect(this.echo);
    this.dull.connect(this.far).connect(this.level);
    this.dull.connect(this.room);
    this.level.connect(this.presence).connect(this.heard).connect(this.meterNode).connect(ctx.destination);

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
    to(this.wet.gain, mix['reverb.amount'] / 100);
    to(this.far.gain, mix['echo.amount'] / 100);
    to(this.echo.delayTime, mix['echo.time'] / 1000);
    to(this.again.gain, mix['echo.repeats'] / 100);
    to(this.dull.frequency, mix['echo.tone']);
    to(this.level.gain, gain(mix['room.level']));
    if (mix['reverb.size'] !== this.size) {
      // The room: decaying noise stands in for hard walls and a concrete floor. A longer tail is a bigger room.
      this.size = mix['reverb.size'];
      const length = Math.floor(this.ctx.sampleRate * this.size);
      const tail = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
      for (let side = 0; side < 2; side++) {
        const data = tail.getChannelData(side);
        for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.6);
      }
      this.room.buffer = tail;
    }
    const edit = JSON.stringify([mix['room.from'], mix['room.to'], cuts]);
    if (edit !== this.edit) {
      const first = !this.edit;
      this.edit = edit;
      if (!first && this.started) this.run(0);
    }
    if (!this.here && this.started) to(this.presence.gain, mix['handover.under'] / 100);
  }

  /** Bring the room's sound up, or let it give way to a record, as slowly as the mix says. `atOnce` skips the fade. */
  present(here: boolean, atOnce = false) {
    this.here = here;
    if (!this.started) {
      this.started = true;
      this.run(0);
    }
    const now = this.ctx.currentTime;
    const seconds = this.mix[here ? 'handover.fadeIn' : 'handover.fadeOut'];
    const level = here ? 1 : this.mix['handover.under'] / 100;
    this.presence.gain.cancelScheduledValues(now);
    this.presence.gain.setTargetAtTime(level, now, atOnce ? 0.02 : seconds / 3);
    if (this.ctx.state !== 'closed') void this.ctx.resume();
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
    if (this.ctx.state !== 'closed') void this.ctx.close();
  }
}
