// How the street's sound is put together, shared by the street (streetSound.ts) and the Sound view (soundTake.ts), so
// what's judged there is what visitors hear.

export type Scene = 'day' | 'evening' | 'night';
export type Bed = 'morning' | 'evening';
/** What a listener can tell apart. `touch` is the tiles, the brush and the kiln. */
export type Layer = 'street' | 'passing' | 'guitar' | 'echo' | 'touch';

/** A change to one layer: louder or quieter in dB, and how much of its top end is left, from 0 (dull) to 100 (all). */
export type Shape = { level?: number; tone?: number };
export type Mix = Record<Scene | 'touch', Partial<Record<Layer, Shape>>>;
export const LEVEL_RANGE = 18;

/** Which bed each part of the day has, and how loud. Late at night the same street has mostly gone in. */
export const SCENES: Record<Scene, { bed: Bed; gain: number }> = {
  day: { bed: 'morning', gain: 0.7 },
  evening: { bed: 'evening', gain: 0.6 },
  night: { bed: 'evening', gain: 0.3 },
};
export const BED_CROSSFADE = 6;

/** Where the guitar player sits, counted in houses as the street's position is. */
export const GUITAR_AT = 6.5;
/** What's left of the street while a phrase plays, and how long it drops back before the first note. */
const HUSH = 0.5;
export const BREATH = 1.5;
/** The player eases into a phrase, over this many seconds. */
const EASE = 5;
/** How much of a sound comes back off the houses. */
export const ECHO = 0.4;

/** How near the guitar sounds, from 1 beside it to almost 0 at the far end of the street. */
const nearness = (houses: number) => 1 / (1 + (houses / 1.9) ** 2);
export const panAt = (at: number, position: number) => Math.max(-0.85, Math.min(0.85, (at - position) / 2.5));

/** How the guitar reaches you from where you stand. It carries the whole street, as music does between stone walls. */
export function guitarFrom(position: number) {
  const near = nearness(GUITAR_AT - position);
  // Distance takes the top off a sound before it takes the rest.
  return { gain: 0.55 + 0.45 * near, air: 2500 + 8000 * near, pan: panAt(GUITAR_AT, position) * 0.6 };
}

/** One phrase on the guitar, starting at `starts`. The echo is as loud wherever you stand, so from far off you hear more
 *  of the street and less of the strings. */
export function playGuitar(ctx: BaseAudioContext, buffer: AudioBuffer, position: number, starts: number, out: AudioNode, echoes: AudioNode) {
  const from = guitarFrom(position);
  const source = new AudioBufferSourceNode(ctx, { buffer });
  const ease = new GainNode(ctx, { gain: 0.35 });
  const air = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: from.air, Q: 0.3 });
  const gain = new GainNode(ctx, { gain: from.gain });
  const pan = new StereoPannerNode(ctx, { pan: from.pan });
  source.connect(ease).connect(air).connect(gain).connect(pan).connect(out);
  const echo = new GainNode(ctx, { gain: ECHO });
  air.connect(echo).connect(echoes);
  ease.gain.setValueAtTime(0.35, starts).linearRampToValueAtTime(1, starts + EASE);
  source.start(starts);
  return { source, gain, air, pan, echo };
}

/** Something happening down the street: a bell, a tram, a bird. */
export function playMoment(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  { gain: level, pan: side, rate = 1 }: { gain: number; pan: number; rate?: number },
  starts: number,
  out: AudioNode,
  echoes: AudioNode,
) {
  const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: rate });
  const gain = new GainNode(ctx, { gain: level });
  const pan = new StereoPannerNode(ctx, { pan: side });
  source.connect(gain).connect(pan).connect(out);
  gain.connect(new GainNode(ctx, { gain: ECHO })).connect(echoes);
  source.start(starts);
  return { source, pan };
}

/** The street drops back for the guitar, then comes up again behind it. */
export function hush(bed: AudioParam, quiet: boolean, at: number) {
  bed.cancelScheduledValues(at).setTargetAtTime(quiet ? HUSH : 1, at, quiet ? 0.7 : 2.2);
}

/** Plays a bed through once, rising and falling so the next can start under its last seconds. Returns when that is. */
export function playBedOnce(ctx: BaseAudioContext, buffer: AudioBuffer, out: AudioNode, start: number, offset: number) {
  const length = buffer.duration - offset;
  const source = new AudioBufferSourceNode(ctx, { buffer });
  const fade = new GainNode(ctx, { gain: 0 });
  const curve = (rising: boolean) =>
    Float32Array.from({ length: 33 }, (_, i) => Math.sin(((rising ? i : 32 - i) / 32) * (Math.PI / 2)));
  fade.gain.setValueCurveAtTime(curve(true), start, BED_CROSSFADE);
  fade.gain.setValueCurveAtTime(curve(false), start + length - BED_CROSSFADE, BED_CROSSFADE);
  source.connect(fade).connect(out);
  source.start(start, offset);
  return start + length - BED_CROSSFADE;
}

/** How a sound comes back off two rows of tiled houses: a soft scatter that dulls and dies away within two seconds. */
export function stoneStreet(sampleRate: number, random: () => number = Math.random) {
  const length = Math.round(sampleRate * 2);
  const echo = new AudioBuffer({ numberOfChannels: 2, length, sampleRate });
  const first = Math.round(sampleRate * 0.025);
  for (let side = 0; side < 2; side++) {
    const samples = echo.getChannelData(side);
    let last = 0;
    for (let i = first; i < length; i++) {
      const gone = i / length;
      last += (random() * 2 - 1 - last) * (0.5 - 0.4 * gone);
      samples[i] = last * Math.exp(-6 * gone) * (1 - gone);
    }
  }
  return echo;
}

/** One layer's way out to the mix, where its level and tone are shaped. */
export function layerBus(ctx: AudioContext, out: AudioNode) {
  const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: ctx.sampleRate / 2, Q: -3 });
  const level = new GainNode(ctx, { gain: 1 });
  tone.connect(level).connect(out);
  return {
    input: tone as AudioNode,
    shape({ level: dB = 0, tone: top = 100 }: Shape = {}, seconds = 0.05) {
      const now = ctx.currentTime;
      // Evenly by ear, from 500 Hz up. All the way up, it changes nothing.
      tone.frequency.setTargetAtTime(top >= 100 ? ctx.sampleRate / 2 : 500 * 32 ** (top / 100), now, seconds);
      level.gain.setTargetAtTime(dB <= -LEVEL_RANGE ? 0 : 10 ** (dB / 20), now, seconds);
    },
  };
}
export type LayerBus = ReturnType<typeof layerBus>;
