// The sound of the room before any record is on: people in a museum hall, far off. It is a real recording, played into
// the room's reverb and echo (space.ts), and it moves to the back of the room when the music begins: quieter, duller,
// and still there. Which part of the recording is used and every amount come from the room's mix (_sound/room.json),
// so what the Sound Board shows is what is heard.
// The recording is only a few minutes long, and one that goes round is heard to go round. So it is never looped: it is
// played as one long stretch after another, each from somewhere else in it and laid slowly over the end of the last,
// where the two are about as loud. The hall goes on, and never starts again.
import { gain, kept, type Cut, type RoomMix } from './roomMix';
import type { Space } from './space';

/** Long enough that a join in the recording never clicks. */
const JOIN = 0.03;
/** How long one stretch takes to become the next, and how long a stretch may be, in seconds. */
const CROSS = 7;
const SHORTEST = 26;
const LONGEST = 46;
/** Its loudness is looked at in steps this long, to find where stretches can meet. */
const STEP = 0.5;
/** Two sounds that have nothing to do with each other stay as loud together all the way across on these. */
const RISE = Float32Array.from({ length: 65 }, (_, i) => Math.sin((i / 64) * (Math.PI / 2)));
const FALL = RISE.slice().reverse();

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
  /** What is kept of the recording: where it begins in `buffer`, how long it is, and how loud each step of it is, in dB. */
  private tape?: { buffer: AudioBuffer; base: number; length: number; loud: number[]; usual: number };
  /** One run of stretches. Starting somewhere else begins another. */
  private playing?: { bus: GainNode; laid: { source: AudioBufferSourceNode; when: number; offset: number; length: number }[]; timer: number };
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

  /** What is kept of the recording, end to end, each join eased so it doesn't click. */
  private wind() {
    const full = this.full!;
    const rate = full.sampleRate;
    const parts = kept(this.mix, this.cuts).map(([a, b]) => [Math.floor(a * rate), Math.min(full.length, Math.floor(b * rate))] as const);
    const samples = Math.max(1, parts.reduce((sum, [a, b]) => sum + (b - a), 0));
    let buffer = full;
    let base = parts[0]![0];
    if (parts.length > 1) {
      base = 0;
      buffer = this.ctx.createBuffer(full.numberOfChannels, samples, rate);
      const ease = Math.floor(JOIN * rate);
      for (let side = 0; side < full.numberOfChannels; side++) {
        const from = full.getChannelData(side);
        const into = buffer.getChannelData(side);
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
    }
    const data = buffer.getChannelData(0);
    const step = Math.floor(STEP * rate);
    const loud: number[] = [];
    for (let at = base; at + step <= base + samples; at += step) {
      let sum = 0;
      for (let i = at; i < at + step; i += 4) sum += data[i]! ** 2;
      loud.push(10 * Math.log10(sum / (step / 4) + 1e-9));
    }
    const usual = loud.slice().sort((a, b) => a - b)[loud.length >> 1] ?? -90;
    return { buffer, base: base / rate, length: samples / rate, loud, usual };
  }

  /** How far a crossing at `at` strays from how loud the hall usually is: a footstep or a silence there would be heard to come or go. */
  private strays(at: number) {
    const { loud, usual } = this.tape!;
    const steps = loud.slice(Math.floor(at / STEP), Math.floor((at + CROSS) / STEP));
    if (steps.length < CROSS / STEP) return 99;
    return steps.reduce((sum, dB) => sum + Math.abs(dB - usual), 0) / steps.length + 0.4 * Math.max(...steps.map(dB => Math.abs(dB - usual)));
  }

  /** Lays the next stretch over the end of the last. */
  private lay(from?: number) {
    const { tape, playing } = this;
    if (!tape || !playing) return;
    const last = playing.laid[playing.laid.length - 1];
    const when = last ? last.when + last.length - CROSS : this.ctx.currentTime;
    const short = Math.min(SHORTEST, tape.length);
    let offset = from ?? 0;
    if (from === undefined) {
      const recent = playing.laid.slice(-3);
      let best = Infinity;
      for (let at = 0; at + short <= tape.length; at += STEP) {
        // The longer ago a part was heard, the less it matters that it comes round.
        const again = recent.reduce((sum, was, i) => sum + (Math.max(0, Math.min(at + short, was.offset + was.length) - Math.max(at, was.offset)) / short) * (i + 1) * 6, 0);
        const cost = this.strays(at) + again + Math.random() * 2;
        if (cost < best) [best, offset] = [cost, at];
      }
    }
    let length = Math.min(short, tape.length - offset);
    let best = Infinity;
    for (let long = short; long <= Math.min(LONGEST, tape.length - offset); long += STEP) {
      const cost = this.strays(offset + long - CROSS) + Math.random();
      if (cost < best) [best, length] = [cost, long];
    }
    const source = this.ctx.createBufferSource();
    source.buffer = tape.buffer;
    const fade = this.ctx.createGain();
    if (last) {
      fade.gain.setValueAtTime(0, 0);
      fade.gain.setValueCurveAtTime(RISE, when, CROSS);
    }
    fade.gain.setValueCurveAtTime(FALL, when + length - CROSS, CROSS);
    source.connect(fade).connect(playing.bus);
    source.start(when, tape.base + offset, length);
    source.onended = () => fade.disconnect();
    playing.laid.push({ source, when, offset, length });
    if (playing.laid.length > 6) playing.laid.shift();
  }

  /** Has the hall laid out as far as `until`, on the sound's own clock. */
  fill(until: number) {
    const laid = this.playing?.laid;
    // Too little was kept to cross from one part of it to another, so it can only go round.
    if (!laid || !this.tape || this.tape.length < SHORTEST) return;
    for (let last = laid[laid.length - 1]; last && last.when + last.length - CROSS < until; last = laid[laid.length - 1]) this.lay();
  }

  private halt(seconds: number) {
    const was = this.playing;
    this.playing = undefined;
    if (!was) return;
    window.clearInterval(was.timer);
    const now = this.ctx.currentTime;
    was.bus.gain.setTargetAtTime(0, now, seconds / 6);
    for (const { source } of was.laid) source.stop(now + seconds);
  }

  /** Plays on from `from` seconds into what is kept. */
  private run(from: number) {
    if (!this.full) return;
    this.halt(0.25);
    const tape = (this.tape = this.wind());
    const now = this.ctx.currentTime;
    const bus = this.ctx.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, now, 0.03);
    bus.connect(this.feed);
    this.playing = { bus, laid: [], timer: 0 };
    const at = ((from % tape.length) + tape.length) % tape.length;
    if (tape.length < SHORTEST) {
      const source = this.ctx.createBufferSource();
      source.buffer = tape.buffer;
      source.loop = true;
      source.loopStart = tape.base;
      source.loopEnd = tape.base + tape.length;
      source.connect(bus);
      source.start(now, tape.base + at);
      this.playing.laid.push({ source, when: now, offset: at, length: Infinity });
      return;
    }
    // Too near the end for a whole stretch: it starts as late as one can.
    this.lay(Math.min(at, tape.length - SHORTEST));
    // Well ahead, since a page that is out of sight is woken only now and then.
    const ahead = () => this.fill(this.ctx.currentTime + 90);
    ahead();
    this.playing.timer = window.setInterval(ahead, 5000);
  }

  /** Where it is in what is kept of the recording, in seconds, and how long that is. */
  place() {
    const { tape, playing } = this;
    const now = this.ctx.currentTime;
    const on = playing?.laid.filter(one => one.when <= now).pop();
    return tape && on ? { at: (on.offset + now - on.when) % tape.length, length: tape.length } : null;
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
    this.halt(0.3);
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
    this.halt(0);
    this.heard.disconnect();
  }
}
