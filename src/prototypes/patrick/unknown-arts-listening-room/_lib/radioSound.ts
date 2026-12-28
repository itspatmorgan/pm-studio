// The radio's sound. Everything but the music is made here, with no files: the static and its crackle, the whistle a station
// makes as the needle nears it, the hum of the set, a keyed carrier. All of it leaves through one small speaker, so it's narrow,
// in mono and a little overdriven. The world, when it opens, will take the music out of this box.
import { CARRIER, FAR_OFF, STATIONS } from '../_data/stations';
import { heardAt, reception } from './band';

const CODE: Record<string, string> = { A: '.-', K: '-.-', N: '-.', O: '---', R: '.-.', S: '...', T: '-', U: '..-', W: '.--' };

/** White noise with the odd pop in it. */
function staticBuffer(ctx: AudioContext) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, rate * 6, rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
  for (let at = 0; at < data.length; at += Math.floor(rate * (0.08 + Math.random() * 0.7))) {
    const size = 0.4 + Math.random() * 1.6;
    for (let i = 0; i < 60 && at + i < data.length; i++) data[at + i]! += (Math.random() * 2 - 1) * size * Math.exp(-i / 12);
  }
  return buffer;
}

/** A tone keyed in Morse, to loop. */
function carrierBuffer(ctx: AudioContext, text: string) {
  const unit = 0.085;
  const marks: [on: boolean, units: number][] = [];
  for (const word of text.split(' ')) {
    for (const letter of word) {
      for (const sign of CODE[letter] ?? '') marks.push([true, sign === '.' ? 1 : 3], [false, 1]);
      marks.push([false, 2]);
    }
    marks.push([false, 4]);
  }
  marks.push([false, 14]);
  const rate = ctx.sampleRate;
  const total = marks.reduce((sum, [, units]) => sum + units, 0) * unit;
  const buffer = ctx.createBuffer(1, Math.ceil(total * rate), rate);
  const data = buffer.getChannelData(0);
  let i = 0;
  for (const [on, units] of marks) {
    const n = Math.round(units * unit * rate);
    if (on) for (let k = 0; k < n; k++) data[i + k] = Math.sin((2 * Math.PI * 640 * k) / rate) * Math.min(1, k / 200, (n - k) / 200);
    i += n;
  }
  return buffer;
}

function overdrive() {
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    curve[i] = Math.tanh(2.2 * x) / Math.tanh(2.2);
  }
  return curve;
}

type Playing = { at: number; audio: HTMLAudioElement; thin: BiquadFilterNode; gain: GainNode };
type Set = {
  ctx: AudioContext;
  tubes: GainNode;
  hum: GainNode;
  hiss: GainNode;
  whistle: OscillatorNode;
  whistleGain: GainNode;
  carrier: GainNode;
  farOff: Playing;
  stations: Playing[];
  meter: AnalyserNode;
  scope: Float32Array<ArrayBuffer>;
};

export class RadioSound {
  private set: Set | null = null;
  private wentOffAt = 0;
  private rest = 0;
  on = false;

  private build(): Set | null {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    const ctx = new Ctx();

    // The speaker: what goes in comes out small and boxy.
    const speaker = ctx.createGain();
    speaker.channelCount = 1;
    speaker.channelCountMode = 'explicit';
    const low = ctx.createBiquadFilter();
    low.type = 'highpass';
    low.frequency.value = 260;
    const box = ctx.createBiquadFilter();
    box.type = 'peaking';
    box.frequency.value = 950;
    box.Q.value = 1.2;
    box.gain.value = 7;
    const nose = ctx.createBiquadFilter();
    nose.type = 'peaking';
    nose.frequency.value = 2400;
    nose.Q.value = 1.4;
    nose.gain.value = 3;
    const high = ctx.createBiquadFilter();
    high.type = 'lowpass';
    high.frequency.value = 3300;
    const drive = ctx.createWaveShaper();
    drive.curve = overdrive();
    const tubes = ctx.createGain();
    tubes.gain.value = 0;
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    const out = ctx.createGain();
    out.gain.value = 0.9;
    speaker.connect(low).connect(box).connect(nose).connect(high).connect(drive).connect(tubes).connect(meter).connect(out).connect(ctx.destination);

    // The set itself hums, whatever it's tuned to.
    const hum = ctx.createGain();
    hum.gain.value = 0;
    for (const [hz, level] of [
      [100, 1],
      [200, 0.35],
      [300, 0.12],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(hum);
      osc.start();
    }
    hum.connect(out);

    const noise = ctx.createBufferSource();
    noise.buffer = staticBuffer(ctx);
    noise.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1700;
    band.Q.value = 0.35;
    const hiss = ctx.createGain();
    hiss.gain.value = 0;
    // Static comes and goes a little, as the air does.
    const fade = ctx.createOscillator();
    fade.frequency.value = 0.23;
    const fadeDepth = ctx.createGain();
    fadeDepth.gain.value = 0.18;
    const fading = ctx.createGain();
    fade.connect(fadeDepth).connect(fading.gain);
    noise.connect(band).connect(hiss).connect(fading).connect(speaker);
    noise.start();
    fade.start();

    const whistle = ctx.createOscillator();
    whistle.frequency.value = 1000;
    const whistleGain = ctx.createGain();
    whistleGain.gain.value = 0;
    whistle.connect(whistleGain).connect(speaker);
    whistle.start();

    const keyed = ctx.createBufferSource();
    keyed.buffer = carrierBuffer(ctx, CARRIER.spells);
    keyed.loop = true;
    const carrier = ctx.createGain();
    carrier.gain.value = 0;
    keyed.connect(carrier).connect(speaker);
    keyed.start();

    const play = (at: number, src: string): Playing => {
      const audio = new Audio();
      // As the turntable does: the published studio plays it from another address.
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audio.loop = true;
      audio.src = src;
      const thin = ctx.createBiquadFilter();
      thin.type = 'highpass';
      thin.frequency.value = 60;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(thin).connect(gain).connect(speaker);
      return { at, audio, thin, gain };
    };

    return {
      ctx,
      tubes,
      hum,
      hiss,
      whistle,
      whistleGain,
      carrier,
      meter,
      scope: new Float32Array(meter.fftSize),
      stations: STATIONS.map(s => play(s.at, s.src)),
      farOff: play(FAR_OFF.at, FAR_OFF.src),
    };
  }

  /** Call from the press itself: a browser lets sound start only then. */
  power(on: boolean, needle: number) {
    this.set ??= this.build();
    const set = this.set;
    if (!set || on === this.on) return;
    this.on = on;
    window.clearTimeout(this.rest);
    const { ctx } = set;
    const now = ctx.currentTime;
    const all = [...set.stations, set.farOff];
    if (on) {
      void ctx.resume();
      // A station kept broadcasting while the set was off.
      const away = this.wentOffAt ? (performance.now() - this.wentOffAt) / 1000 : 0;
      for (const { audio } of all) {
        if (away && audio.duration) audio.currentTime = (audio.currentTime + away) % audio.duration;
        void audio.play().catch(() => {});
      }
      this.click(set);
      set.hum.gain.cancelScheduledValues(now);
      set.hum.gain.setTargetAtTime(0.016, now, 0.25);
      // Valves take a moment to warm.
      set.tubes.gain.cancelScheduledValues(now);
      set.tubes.gain.setValueAtTime(0, now + 0.7);
      set.tubes.gain.linearRampToValueAtTime(1, now + 2.4);
      this.tune(needle, 0.001);
    } else {
      this.wentOffAt = performance.now();
      this.click(set);
      set.tubes.gain.cancelScheduledValues(now);
      set.tubes.gain.setTargetAtTime(0, now, 0.09);
      set.hum.gain.cancelScheduledValues(now);
      set.hum.gain.setTargetAtTime(0, now, 0.15);
      this.rest = window.setTimeout(() => {
        for (const { audio } of all) audio.pause();
        void ctx.suspend();
      }, 900);
    }
  }

  private click(set: Set) {
    const { ctx } = set;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(60, t + 0.05);
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  tune(needle: number, glide = 0.035) {
    const set = this.set;
    if (!set) return;
    const now = set.ctx.currentTime;
    const heard = heardAt(needle);
    let best = 0;
    for (const s of set.stations) {
      const off = Math.abs(needle - s.at);
      const strength = reception(needle, s.at);
      best = Math.max(best, strength);
      s.gain.gain.setTargetAtTime(strength * strength * 0.95, now, glide);
      // Off the middle of a station only its top end comes through.
      s.thin.frequency.setTargetAtTime(Math.min(4200, 60 + off * 42000), now, glide);
    }
    const off = Math.abs(heard.off);
    set.whistle.frequency.setTargetAtTime(Math.min(6500, 40 + off * 70000), now, glide);
    set.whistleGain.gain.setTargetAtTime(off < 0.0015 ? 0 : 0.022 * 4 * best * (1 - best), now, glide);
    set.carrier.gain.setTargetAtTime(heard.carrier * 0.045, now, glide);
    set.farOff.gain.gain.setTargetAtTime(heard.farOff * 0.6, now, glide);
    set.farOff.thin.frequency.setTargetAtTime(500, now, glide);
    const clear = (1 - best) ** 1.5 * (1 - 0.5 * heard.carrier) * (1 - 0.4 * heard.farOff);
    set.hiss.gain.setTargetAtTime(0.15 * clear + 0.008, now, glide);
  }

  /** How loud the speaker is right now, 0 to 1. */
  level() {
    const set = this.set;
    if (!set || !this.on) return 0;
    set.meter.getFloatTimeDomainData(set.scope);
    let sum = 0;
    for (const v of set.scope) sum += v * v;
    return Math.min(1, Math.sqrt(sum / set.scope.length) * 3.2);
  }

  dispose() {
    window.clearTimeout(this.rest);
    const set = this.set;
    this.set = null;
    this.on = false;
    if (!set) return;
    for (const { audio } of [...set.stations, set.farOff]) {
      audio.pause();
      audio.removeAttribute('src');
    }
    void set.ctx.close();
  }
}
