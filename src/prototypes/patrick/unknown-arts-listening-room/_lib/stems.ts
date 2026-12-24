// The song as its parts: the first minute of each stem, started together and looping, so a view can put each one somewhere,
// turn it up or down, and read how loud it is right now to draw with. The two proofs share it.
import bass from '../hosted-media/excerpts/bass.m4a';
import guitar from '../hosted-media/excerpts/guitar.m4a';
import percussion from '../hosted-media/excerpts/percussion.m4a';
import piano from '../hosted-media/excerpts/piano.m4a';
import delay from '../hosted-media/excerpts/return-delay.m4a';
import reverb from '../hosted-media/excerpts/return-reverb.m4a';
import strings from '../hosted-media/excerpts/strings.m4a';

const FILES = { piano, guitar, percussion, bass, strings, reverb, delay };
export type StemId = keyof typeof FILES;
export const STEM_IDS = Object.keys(FILES) as StemId[];
/** Where each part's recording is, for whoever wants to draw it. */
export const STEM_FILES: Record<StemId, string> = FILES;
export type Levels = Record<StemId, number>;

/** Each part's recording, read once and kept, so putting the record on again doesn't wait. */
const read = new Map<StemId, Promise<AudioBuffer>>();
function recording(id: StemId) {
  let found = read.get(id);
  if (!found) {
    found = fetch(FILES[id])
      .then(file => file.arrayBuffer())
      .then(data => new OfflineAudioContext(2, 1, 48000).decodeAudioData(data));
    found.catch(() => read.delete(id));
    read.set(id, found);
  }
  return found;
}
/** Has the record ready before it's asked for. */
export const readStems = () => Promise.all(STEM_IDS.map(recording));

type Part = { buffer?: AudioBuffer; gain: GainNode; pan: StereoPannerNode; meter: AnalyserNode; peak: number; level: number; source?: AudioBufferSourceNode; fade?: GainNode };

export class Stems {
  readonly ctx: BaseAudioContext;
  /** Its own way out, unless it's played into somewhere else. */
  private own?: AudioContext;
  private noise: AudioBufferSourceNode;
  private parts = {} as Record<StemId, Part>;
  private scope = new Float32Array(512);
  private low: BiquadFilterNode;
  private high: BiquadFilterNode;
  private hiss: GainNode;
  private out: GainNode;
  private startedAt = 0;
  private speed = 1;
  playing = false;

  /** Make it inside the press that starts the piece: a browser lets sound begin only then. Give it `into` to play it there. */
  constructor(into?: AudioNode) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!into) this.own = new Ctx();
    const ctx = (this.ctx = into ? into.context : this.own!);
    const out = (this.out = ctx.createGain());
    out.gain.value = 0.85;
    this.low = ctx.createBiquadFilter();
    this.low.type = 'highpass';
    this.low.frequency.value = 20;
    this.high = ctx.createBiquadFilter();
    this.high.type = 'lowpass';
    this.high.frequency.value = 20000;
    this.low.connect(this.high).connect(out).connect(into ?? ctx.destination);

    // Surface noise, for an old year or a change of station.
    const noise = (this.noise = ctx.createBufferSource());
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.35 + (Math.random() < 0.0004 ? (Math.random() * 2 - 1) * 3 : 0);
    noise.buffer = buffer;
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2200;
    band.Q.value = 0.4;
    this.hiss = ctx.createGain();
    this.hiss.gain.value = 0;
    noise.connect(band).connect(this.hiss).connect(out);
    noise.start();

    for (const id of STEM_IDS) {
      const meter = ctx.createAnalyser();
      meter.fftSize = 512;
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner();
      meter.connect(gain).connect(pan).connect(this.low);
      this.parts[id] = { gain, pan, meter, peak: 0.02, level: 0 };
    }
  }

  async load() {
    const all = await readStems();
    STEM_IDS.forEach((id, i) => (this.parts[id].buffer = all[i]));
  }

  /** Starts every part together, `from` seconds in. Left to itself it goes round again at the end. */
  start(from = 0, round = true) {
    if (this.playing) return;
    if (this.own && this.own.state !== 'closed') void this.own.resume();
    const at = this.ctx.currentTime + 0.08;
    for (const id of STEM_IDS) {
      const part = this.parts[id];
      if (!part.buffer) continue;
      const source = this.ctx.createBufferSource();
      source.buffer = part.buffer;
      source.loop = round;
      source.playbackRate.value = this.speed;
      const fade = this.ctx.createGain();
      source.connect(fade).connect(part.meter);
      source.start(at, from % part.buffer.duration);
      part.source = source;
      part.fade = fade;
    }
    this.startedAt = at - from;
    this.playing = true;
  }

  /** How loud each part is now, 0 to 1 against its own loudest, quick to rise and slow to fall. */
  levels(): Levels {
    const out = {} as Levels;
    for (const id of STEM_IDS) {
      const part = this.parts[id];
      part.meter.getFloatTimeDomainData(this.scope);
      let sum = 0;
      for (const v of this.scope) sum += v * v;
      const rms = Math.sqrt(sum / this.scope.length);
      part.peak = Math.max(part.peak * 0.9996, rms, 0.02);
      const now = Math.min(1, rms / part.peak);
      part.level += (now - part.level) * (now > part.level ? 0.5 : 0.07);
      out[id] = part.level;
    }
    return out;
  }

  /** Where a part sits between the ears, and how loud. */
  mix(id: StemId, gain: number, pan = 0, glide = 0.12) {
    const part = this.parts[id];
    const now = this.ctx.currentTime;
    part.gain.gain.setTargetAtTime(gain, now, glide);
    part.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), now, glide);
  }

  /** What everything is heard through: how much bottom and top is left, how much surface noise, and how fast it runs. */
  tone({ low = 20, high = 20000, hiss = 0, speed = 1 }: { low?: number; high?: number; hiss?: number; speed?: number }, glide = 0.25) {
    const now = this.ctx.currentTime;
    this.low.frequency.setTargetAtTime(low, now, glide);
    this.high.frequency.setTargetAtTime(high, now, glide);
    this.hiss.gain.setTargetAtTime(hiss, now, glide * 0.5);
    this.speed = speed;
    // Every part slows by the same amount at the same moment, so they stay together.
    for (const id of STEM_IDS) this.parts[id].source?.playbackRate.setTargetAtTime(speed, now, glide);
  }

  /** How loud the whole thing is, 0 to 1. */
  volume(level: number) {
    this.out.gain.setTargetAtTime(0.85 * level * level * 1.6, this.ctx.currentTime, 0.05);
  }

  /** Puts the needle down somewhere else, in seconds. */
  seek(to: number) {
    if (!this.playing) return;
    this.stop();
    this.start(to);
  }

  /** Seconds since it started. */
  time() {
    return this.playing ? Math.max(0, this.ctx.currentTime - this.startedAt) : 0;
  }

  /** Lifts the needle: the parts stop, eased so it isn't a click, ready to start again. */
  stop() {
    const now = this.ctx.currentTime;
    for (const id of STEM_IDS) {
      const part = this.parts[id];
      part.fade?.gain.setTargetAtTime(0, now, 0.05);
      part.source?.stop(now + 0.4);
      part.source = part.fade = undefined;
    }
    this.playing = false;
  }

  dispose() {
    this.stop();
    if (this.own) {
      if (this.own.state !== 'closed') void this.own.close();
      return;
    }
    // It was playing into a room that goes on without it.
    this.noise.stop();
    window.setTimeout(() => this.out.disconnect(), 600);
  }
}
