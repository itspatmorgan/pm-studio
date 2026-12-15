// Plays a take in the Sound view: from anywhere, around a stretch, and with any layer alone. One desk lasts as long as
// the page, so saving a note or a mix (which reloads the view's code) doesn't stop what's playing.
import { layerBus, type Layer, type LayerBus, type Shape } from './soundMix';
import type { Shown } from './soundPicture';

export type Range = { from: number; to: number };
/** A take made ready: each layer to play, and to draw. */
export type ReadyTake = { layers: Map<Layer, AudioBuffer>; shown: Map<Layer, Shown> };
/** A breath between rounds of a loop. */
const GAP = 0.35;
/** Long enough that starting and stopping never clicks, which would look like a fault in the sound. */
const FADE = 0.012;

class SoundDesk {
  private ctx = new AudioContext({ latencyHint: 'balanced', sampleRate: 44100 });
  private master = new GainNode(this.ctx, { gain: 0.5 });
  private layers = new Map<Layer, { bus: LayerBus; gate: GainNode }>();
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private stems = new Map<Layer, AudioBuffer>();
  private round: { sources: AudioBufferSourceNode[]; fades: GainNode[]; starts: number; from: number; to: number } | null = null;
  private timer = 0;
  private rest = 0;
  private seconds = 0;
  private leaving = 0;
  loop: Range | null = null;
  /** The last two takes made, by what went into them. One is about 160 MB. */
  readonly ready = new Map<string, ReadyTake>();
  playing = false;
  /** Told when playing starts or stops. */
  onChange: () => void = () => {};

  constructor() {
    this.master.connect(this.ctx.destination);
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

  use(stems: Map<Layer, AudioBuffer>, seconds: number) {
    if (stems === this.stems) return;
    this.pause();
    this.stems = stems;
    this.seconds = seconds;
    this.rest = 0;
    this.loop = null;
  }

  private layer(name: Layer) {
    let layer = this.layers.get(name);
    if (!layer) {
      const gate = new GainNode(this.ctx, { gain: 1 });
      gate.connect(this.master);
      layer = { gate, bus: layerBus(this.ctx, gate) };
      this.layers.set(name, layer);
    }
    return layer;
  }

  shape(name: Layer, shape: Shape | undefined, heard: boolean) {
    const { bus, gate } = this.layer(name);
    bus.shape(shape);
    gate.gain.setTargetAtTime(heard ? 1 : 0, this.ctx.currentTime, 0.02);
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
    const sources = [...this.stems].map(([name, buffer]) => {
      const source = new AudioBufferSourceNode(this.ctx, { buffer });
      const fade = new GainNode(this.ctx, { gain: 0 });
      fade.gain.setValueAtTime(0, starts).linearRampToValueAtTime(1, starts + ramp);
      fade.gain.setValueAtTime(1, starts + length - ramp).linearRampToValueAtTime(0, starts + length);
      fades.push(fade);
      source.connect(fade).connect(this.layer(name).bus.input);
      source.start(starts, from, length);
      return source;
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
