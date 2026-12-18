// Plays a take in the Sound view, through the street's own mix: from anywhere, around a stretch, and with any track
// alone. One desk lasts as long as the page, so saving a note or a mix doesn't stop what's playing.
import { OPEN_AIR, STRIPS, mixer, soundInto, type Heard, type SceneMix, type SoundId, type Strip, type Track } from './soundMix';
import type { Shown } from './soundPicture';
import type { Part, Take } from './soundTake';

export type Range = { from: number; to: number };
/** A take made ready: each clip to play, and each track to draw. */
export type ReadyTake = { parts: Part[]; shown: Map<Track, Shown> };
/** A breath between rounds of a loop. */
const GAP = 0.35;
/** Long enough that starting and stopping never clicks, which would look like a fault in the sound. */
const FADE = 0.012;
/** What nothing at all measures. */
export const SILENCE = -90;

class SoundDesk {
  private ctx = new AudioContext({ latencyHint: 'balanced', sampleRate: 44100 });
  private master = new GainNode(this.ctx, { gain: 0.5 });
  private air = new BiquadFilterNode(this.ctx, { type: 'lowpass', frequency: OPEN_AIR, Q: 0.3 });
  readonly strips = mixer(this.ctx, this.air, this.master);
  private listeners = new Map<Strip, AnalyserNode>();
  private samples = new Float32Array(2048);
  private sounds = new Map<SoundId, { path: ReturnType<typeof soundInto>; into: AudioNode }>();
  private streetInto: AudioNode;
  private rainInto: AudioNode;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private parts: Part[] = [];
  private round: { sources: AudioBufferSourceNode[]; fades: GainNode[]; starts: number; from: number; to: number } | null = null;
  private timer = 0;
  private rest = 0;
  private seconds = 0;
  private leaving = 0;
  private shaped = '';
  loop: Range | null = null;
  /** The last two takes made, by what went into them. One is about 110 MB. */
  readonly ready = new Map<string, ReadyTake>();
  playing = false;
  /** Told when playing starts or stops. */
  onChange: () => void = () => {};

  constructor() {
    this.air.connect(this.master);
    this.master.connect(this.ctx.destination);
    for (const strip of STRIPS) {
      const listener = new AnalyserNode(this.ctx, { fftSize: 2048, smoothingTimeConstant: 0.75, minDecibels: -110, maxDecibels: -20 });
      this.strips[strip].level.connect(listener);
      this.listeners.set(strip, listener);
    }
    this.streetInto = this.split(this.strips.street);
    this.rainInto = this.split(this.strips.rain);
  }

  /** One way in for a clip's four channels: the first two are heard straight, and the reverb gets the next two. */
  private split({ dry, wet }: { dry: AudioNode; wet: AudioNode }) {
    const input = new ChannelSplitterNode(this.ctx, { numberOfOutputs: 4 });
    [dry, wet].forEach((out, i) => {
      const pair = new ChannelMergerNode(this.ctx, { numberOfInputs: 2 });
      input.connect(pair, i * 2, 0);
      input.connect(pair, i * 2 + 1, 1);
      pair.connect(out);
    });
    return input;
  }

  private into({ track, id }: Part['clip']) {
    if (track === 'street') return this.streetInto;
    if (track === 'rain') return this.rainInto;
    const sound = id as SoundId;
    let way = this.sounds.get(sound);
    if (!way) {
      const path = soundInto(this.ctx, sound, this.strips[track]);
      way = { path, into: this.split(path) };
      this.sounds.set(sound, way);
    }
    return way.into;
  }

  /** How loud a strip is right now, at its loudest and on average, in dB. */
  meter(strip: Strip) {
    this.listeners.get(strip)!.getFloatTimeDomainData(this.samples);
    let peak = 0;
    let sum = 0;
    for (const sample of this.samples) {
      peak = Math.max(peak, Math.abs(sample));
      sum += sample * sample;
    }
    const dB = (value: number) => Math.max(SILENCE, 20 * Math.log10(value + 1e-9));
    return { peak: dB(peak), level: dB(Math.sqrt(sum / this.samples.length)) };
  }
  /** How many dB a strip's compressor is holding back right now. */
  heldBack = (strip: Strip) => -(this.strips[strip].squeeze?.reduction ?? 0);
  /** How much of each pitch a strip has right now, from 0 to 255, evenly up to 22,050 Hz. */
  pitches(strip: Strip, into: Uint8Array<ArrayBuffer>) {
    this.listeners.get(strip)!.getByteFrequencyData(into);
  }

  load = (url: string) => {
    const known = this.buffers.get(url);
    if (known) return known;
    const loading = fetch(url)
      .then(response => {
        if (!response.ok) throw new Error(`Sound ${url}: ${response.status}`);
        return response.arrayBuffer();
      })
      .then(data => this.ctx.decodeAudioData(data));
    loading.catch(() => this.buffers.delete(url));
    this.buffers.set(url, loading);
    return loading;
  };

  use(parts: Part[], take: Take) {
    if (parts === this.parts) return;
    this.pause();
    this.parts = parts;
    this.seconds = take.seconds;
    this.rest = 0;
    this.loop = null;
    for (const { clip } of parts) this.into(clip);
  }

  /** Sets everything as the mix says. `heard` is for listening to one track, and isn't part of the mix. */
  shape(mix: SceneMix, heard: (strip: Strip) => Heard) {
    const key = JSON.stringify([mix, STRIPS.map(heard)]);
    if (key === this.shaped) return;
    this.shaped = key;
    for (const strip of STRIPS) this.strips[strip].shape(mix, 0.03, heard(strip));
    for (const { path } of this.sounds.values()) path.shape(mix, 0.03);
  }

  setVolume(volume: number) {
    this.master.gain.setTargetAtTime(volume ** 1.6, this.ctx.currentTime, 0.03);
  }

  /** Where the take is, as heard: what's leaving the speaker now, not what's being sent to it. */
  time() {
    if (!this.round) return this.rest;
    const { starts, from, to } = this.round;
    return Math.min(to, Math.max(from, from + this.ctx.currentTime - (this.ctx.outputLatency || 0) - starts));
  }

  play(from = this.loop && !(this.rest >= this.loop.from && this.rest < this.loop.to) ? this.loop.from : this.rest) {
    void this.ctx.resume();
    if (from >= this.seconds - 0.05) from = 0;
    this.stop();
    this.playing = true;
    this.startRound(from);
    this.onChange();
  }

  pause() {
    this.rest = this.time();
    this.stop();
    this.playing = false;
    this.onChange();
  }

  seek(to: number) {
    const at = Math.max(0, Math.min(this.seconds, to));
    if (this.playing) this.play(at);
    else this.rest = at;
  }

  /** The view is going away, unless it's only reloading its code, in which case it says it stays. */
  leave() {
    this.leaving = window.setTimeout(() => this.pause(), 400);
  }
  stay() {
    window.clearTimeout(this.leaving);
  }

  private startRound(from: number) {
    const inLoop = this.loop && from >= this.loop.from - 0.001 && from < this.loop.to;
    const to = inLoop ? this.loop!.to : this.seconds;
    const starts = this.ctx.currentTime + 0.03;
    const length = to - from;
    const ramp = Math.min(FADE, length / 3);
    const fades: GainNode[] = [];
    const sources = this.parts.flatMap(({ clip, buffer }) => {
      const first = Math.max(from, clip.at);
      const last = Math.min(to, clip.at + buffer.duration);
      if (last - first < 0.005) return [];
      const source = new AudioBufferSourceNode(this.ctx, { buffer });
      const fade = new GainNode(this.ctx, { gain: 0 });
      fade.gain.setValueAtTime(0, starts).linearRampToValueAtTime(1, starts + ramp);
      fade.gain.setValueAtTime(1, starts + length - ramp).linearRampToValueAtTime(0, starts + length);
      fades.push(fade);
      source.connect(fade).connect(this.into(clip));
      source.start(starts + first - from, first - clip.at, last - first);
      return [source];
    });
    this.round = { sources, fades, starts, from, to };
    const wait = (starts + length - this.ctx.currentTime + (inLoop ? GAP : 0.05)) * 1000;
    this.timer = window.setTimeout(() => {
      if (inLoop && this.loop) this.startRound(this.loop.from);
      else {
        this.round = null;
        this.rest = 0;
        this.playing = false;
        this.onChange();
      }
    }, wait);
  }

  private stop() {
    window.clearTimeout(this.timer);
    if (!this.round) return;
    const now = this.ctx.currentTime;
    for (const fade of this.round.fades) {
      const level = fade.gain.value;
      fade.gain.cancelScheduledValues(now).setValueAtTime(level, now).linearRampToValueAtTime(0, now + FADE);
    }
    for (const source of this.round.sources) source.stop(now + FADE + 0.01);
    this.round = null;
  }
}

let desk: SoundDesk | null = null;
export const soundDesk = () => (desk ??= new SoundDesk());
export type { SoundDesk };
