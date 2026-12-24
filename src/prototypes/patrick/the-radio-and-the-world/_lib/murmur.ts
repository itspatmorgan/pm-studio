// The sound of the room before any record is on: people in a museum hall, far off. It is a real recording, played into
// a reverb with an echo so that it sits in this room, and it gives way when the music begins. Every amount comes from
// the room's mix (_sound/room.json), so what the Sound Board shows is what is heard.
import { gain, type RoomMix } from './roomMix';

export class Murmur {
  private ctx: AudioContext;
  private voice: HTMLAudioElement;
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
  private meterNode: AnalyserNode;
  private samples = new Float32Array(1024);
  private size = 0;
  private mix: RoomMix;
  private here = false;

  /** Make it inside a press: a browser lets sound begin only then. */
  constructor(src: string, mix: RoomMix) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = (this.ctx = new Ctx());
    this.mix = mix;
    const voice = (this.voice = new Audio(src));
    voice.loop = true;
    const source = ctx.createMediaElementSource(voice);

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
    this.meterNode = ctx.createAnalyser();
    this.meterNode.fftSize = 1024;

    const shaped = source.connect(this.low).connect(this.high);
    // A little of it straight, most of it off the walls.
    shaped.connect(this.dry).connect(this.level);
    shaped.connect(this.room).connect(this.wet).connect(this.level);
    // An echo off the far wall: once, clearly, then fainter and duller each time. The echoes ring in the room too.
    shaped.connect(this.echo).connect(this.dull).connect(this.again).connect(this.echo);
    this.dull.connect(this.far).connect(this.level);
    this.dull.connect(this.room);
    this.level.connect(this.presence).connect(this.meterNode).connect(ctx.destination);

    this.shape(mix, 0);
    void voice.play().catch(() => {});
  }

  /** Sets everything as the mix says. */
  shape(mix: RoomMix, glide = 0.05) {
    this.mix = mix;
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
    if (!this.here) to(this.presence.gain, this.playing ? mix['handover.under'] / 100 : 0);
  }

  private playing = false;
  /** Bring the room's sound up, or let it give way to a record, as slowly as the mix says. */
  present(here: boolean) {
    this.here = here;
    this.playing = true;
    const now = this.ctx.currentTime;
    const seconds = this.mix[here ? 'handover.fadeIn' : 'handover.fadeOut'];
    this.presence.gain.cancelScheduledValues(now);
    this.presence.gain.setTargetAtTime(here ? 1 : this.mix['handover.under'] / 100, now, seconds / 3);
    void this.ctx.resume();
    void this.voice.play().catch(() => {});
  }

  /** Silence, at once: for the board's stop key. */
  hush() {
    this.here = false;
    this.playing = false;
    this.presence.gain.cancelScheduledValues(this.ctx.currentTime);
    this.presence.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
  }

  /** How loud it is right now, in dB. */
  meter() {
    this.meterNode.getFloatTimeDomainData(this.samples);
    let sum = 0;
    for (const sample of this.samples) sum += sample * sample;
    return Math.max(-90, 20 * Math.log10(Math.sqrt(sum / this.samples.length) + 1e-9));
  }

  dispose() {
    this.voice.pause();
    void this.ctx.close();
  }
}
