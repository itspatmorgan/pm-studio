// How the street's sound is put together, shared by the street (streetSound.ts) and the Sound view (soundDesk.ts), so
// what's judged there is what visitors hear.

export type Light = 'day' | 'golden' | 'dusk' | 'night';
/** Which sounds belong: golden hour is still the day's street. */
export type Scene = 'day' | 'evening' | 'night';
export type Bed = 'morning' | 'evening';
/** What a listener can tell apart. `rain` is made in code (rainSound.ts); `touch` is the tiles, the brush and the kiln. */
export type Track = 'street' | 'rain' | 'passing' | 'guitar' | 'touch';
/** Everything with settings of its own: the tracks, the reverb they share, and the scene as a whole. */
export type Strip = Track | 'reverb' | 'all';

/** Each recording that can be set on its own, by its file's name. The two street beds have their track to themselves. */
export const SOUND_IDS = [
  'bird-1', 'bird-2', 'bird-3', 'quarter', 'hour', 'tram', 'flute', 'guitar-1', 'guitar-2', 'guitar-3',
  'guitarra-1', 'guitarra-2', 'guitarra-3',
  'tile-scrape', 'tile-lift', 'tile-set-1', 'tile-set-2', 'clink-1', 'clink-2', 'brush-1', 'brush-2', 'brush-3', 'brush-4', 'brush-5', 'kiln',
] as const;
export type SoundId = (typeof SOUND_IDS)[number];
export const STRIPS: Strip[] = ['street', 'rain', 'passing', 'guitar', 'touch', 'reverb', 'all'];

/** What can be set, the least and most it goes to, and where it changes nothing. Pitches are in Hz, levels in dB. */
export const PARAMS = {
  /** All the way down is silence. */
  level: { min: -36, max: 12, plain: 0 },
  lowCut: { min: 20, max: 1000, plain: 20 },
  low: { min: -15, max: 15, plain: 0 },
  mid: { min: -15, max: 15, plain: 0 },
  midAt: { min: 200, max: 6000, plain: 1000 },
  high: { min: -15, max: 15, plain: 0 },
  highCut: { min: 500, max: 20000, plain: 20000 },
  /** Compression: how loud a sound gets before it's held back, by how much, and how fast (in ms) it takes hold and lets go. */
  threshold: { min: -60, max: 0, plain: -30 },
  ratio: { min: 1, max: 12, plain: 1 },
  attack: { min: 1, max: 200, plain: 20 },
  release: { min: 20, max: 1000, plain: 250 },
  /** How much of a track goes to the reverb, in percent. */
  reverb: { min: 0, max: 100, plain: 0 },
  /** One recording's share of its track's reverb, in percent. */
  send: { min: 0, max: 200, plain: 100 },
  /** The reverb itself: how long it rings, in seconds, and how long before it's heard, in ms. */
  size: { min: 0.3, max: 8, plain: 2 },
  delay: { min: 0, max: 200, plain: 25 },
} as const;
export type Param = keyof typeof PARAMS;
export type Settings = Partial<Record<Param, number>>;
export type SceneMix = Partial<Record<Strip | SoundId, Settings>>;
/** Only what differs from plain is kept (_sound/mix.json). */
export type Mix = Record<Light | 'touch', SceneMix>;

/** Bells, trams and music come back off the houses unless they're told not to, and a little of the rain does. */
const HOUSES = 40;
const RAIN_OFF_HOUSES = 30;
export const plain = (id: Strip | SoundId, param: Param): number =>
  param === 'reverb' && (id === 'passing' || id === 'guitar') ? HOUSES : param === 'reverb' && id === 'rain' ? RAIN_OFF_HOUSES : PARAMS[param].plain;
export const setting = (mix: SceneMix | undefined, id: Strip | SoundId, param: Param) => mix?.[id]?.[param] ?? plain(id, param);

/** Which sounds each light has, and how loud its street is. Late at night the same street has mostly gone in. */
export const LIGHTS: Record<Light, { scene: Scene; bed: Bed; gain: number }> = {
  day: { scene: 'day', bed: 'morning', gain: 0.7 },
  golden: { scene: 'day', bed: 'morning', gain: 0.7 },
  dusk: { scene: 'evening', bed: 'evening', gain: 0.6 },
  night: { scene: 'night', bed: 'evening', gain: 0.3 },
};
export const BED_CROSSFADE = 6;
/** Each street recording fades in over its first seconds, for the loop's crossfade. A street that's just starting begins past it. */
export const BED_HEAD = 9;

/** How loud the rain is in each light: the quieter the street, the more of it you hear. */
export const RAIN_AT: Record<Light, number> = { day: 0.75, golden: 0.75, dusk: 0.85, night: 0.95 };
/** What's left of the street's bed while it rains, with fewer people out. */
export const BEDS_IN_RAIN = 0.55;

/** Where the guitar player sits, counted in houses as the street's position is. */
export const GUITAR_AT = 6.5;
/** What's left of the street while a phrase plays, and how long it drops back before the first note. */
const HUSH = 0.5;
export const BREATH = 1.5;
/** The player eases into a phrase, over this many seconds. */
const EASE = 5;
/** The top of what's heard out on the street, with no tile in your hands. */
export const OPEN_AIR = 16000;

/** How near the guitar sounds, from 1 beside it to almost 0 at the far end of the street. */
const nearness = (houses: number) => 1 / (1 + (houses / 1.9) ** 2);
export const panAt = (at: number, position: number) => Math.max(-0.85, Math.min(0.85, (at - position) / 2.5));

/** How the guitar reaches you from where you stand. It carries the whole street, as music does between stone walls. */
export function guitarFrom(position: number) {
  const near = nearness(GUITAR_AT - position);
  // Distance takes the top off a sound before it takes the rest.
  return { gain: 0.55 + 0.45 * near, air: 2500 + 8000 * near, pan: panAt(GUITAR_AT, position) * 0.6 };
}

/** Two ways in: what's heard straight, and what's sent to the reverb. */
export type Into = { dry: AudioNode; wet: AudioNode };

/** One phrase on the guitar, starting at `starts`. The reverb is as loud wherever you stand, so from far off you hear
 *  more of the street and less of the strings. */
export function playGuitar(ctx: BaseAudioContext, buffer: AudioBuffer, position: number, starts: number, into: Into) {
  const from = guitarFrom(position);
  const source = new AudioBufferSourceNode(ctx, { buffer });
  const ease = new GainNode(ctx, { gain: 0.35 });
  const air = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: from.air, Q: 0.3 });
  const gain = new GainNode(ctx, { gain: from.gain });
  const pan = new StereoPannerNode(ctx, { pan: from.pan });
  source.connect(ease).connect(air).connect(gain).connect(pan).connect(into.dry);
  const far = new GainNode(ctx, { gain: 1 });
  air.connect(far).connect(into.wet);
  ease.gain.setValueAtTime(0.35, starts).linearRampToValueAtTime(1, starts + EASE);
  source.start(starts);
  return { source, gain, air, pan, far };
}

/** Something happening down the street: a bell, a tram, a bird. */
export function playMoment(ctx: BaseAudioContext, buffer: AudioBuffer, { gain: level, pan: side, rate = 1 }: { gain: number; pan: number; rate?: number }, starts: number, into: Into) {
  const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: rate });
  const gain = new GainNode(ctx, { gain: level });
  const pan = new StereoPannerNode(ctx, { pan: side });
  source.connect(gain).connect(pan).connect(into.dry);
  gain.connect(into.wet);
  source.start(starts);
  return { source, pan };
}

/** The street drops back for the guitar, then comes up again behind it. */
export function hush(bed: AudioParam, quiet: boolean, at: number) {
  bed.cancelScheduledValues(at).setTargetAtTime(quiet ? HUSH : 1, at, quiet ? 0.7 : 2.2);
}

/** Plays a bed through once, rising and falling so the next can start under its last seconds. Returns when that is. */
export function playBedOnce(ctx: BaseAudioContext, buffer: AudioBuffer, out: AudioNode, start: number, offset: number, fadeIn = BED_CROSSFADE) {
  const length = buffer.duration - offset;
  const source = new AudioBufferSourceNode(ctx, { buffer });
  const fade = new GainNode(ctx, { gain: 0 });
  const curve = (rising: boolean) =>
    Float32Array.from({ length: 33 }, (_, i) => Math.sin(((rising ? i : 32 - i) / 32) * (Math.PI / 2)));
  fade.gain.setValueCurveAtTime(curve(true), start, fadeIn);
  fade.gain.setValueCurveAtTime(curve(false), start + length - BED_CROSSFADE, BED_CROSSFADE);
  source.connect(fade).connect(out);
  source.start(start, offset);
  return start + length - BED_CROSSFADE;
}

/** A steady source of chance, so the reverb is the same every time and everywhere. */
function chance(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How a sound comes back off two rows of tiled houses: a soft scatter that dulls as it dies away. */
function stoneStreet(sampleRate: number, seconds: number) {
  const random = chance(7);
  const length = Math.round(sampleRate * seconds);
  const echo = new AudioBuffer({ numberOfChannels: 2, length, sampleRate });
  for (let side = 0; side < 2; side++) {
    const samples = echo.getChannelData(side);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const gone = i / length;
      last += (random() * 2 - 1 - last) * (0.5 - 0.4 * gone);
      samples[i] = last * Math.exp(-6 * gone) * (1 - gone);
    }
  }
  return echo;
}

const loudness = (dB: number) => (dB <= PARAMS.level.min ? 0 : 10 ** (dB / 20));

/** The five parts of the EQ. The cuts sit out of hearing until they're used. */
const EQ_LOW = 160;
const EQ_HIGH = 4500;
export const EQ_AT = { low: EQ_LOW, high: EQ_HIGH };
function equalizer(ctx: BaseAudioContext) {
  const bands = [
    new BiquadFilterNode(ctx, { type: 'highpass', frequency: 5, Q: -3 }),
    new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: EQ_LOW }),
    new BiquadFilterNode(ctx, { type: 'peaking', frequency: 1000, Q: 0.8 }),
    new BiquadFilterNode(ctx, { type: 'highshelf', frequency: EQ_HIGH }),
    new BiquadFilterNode(ctx, { type: 'lowpass', frequency: ctx.sampleRate / 2, Q: -3 }),
  ] as const;
  for (let i = 1; i < bands.length; i++) bands[i - 1]!.connect(bands[i]!);
  const [lowCut, low, mid, high, highCut] = bands;
  return {
    bands,
    input: lowCut,
    output: highCut,
    shape(get: (param: Param) => number, to: (param: AudioParam, value: number) => void) {
      to(lowCut.frequency, get('lowCut') <= PARAMS.lowCut.min ? 5 : get('lowCut'));
      to(low.gain, get('low'));
      to(mid.gain, get('mid'));
      to(mid.frequency, get('midAt'));
      to(high.gain, get('high'));
      to(highCut.frequency, get('highCut') >= PARAMS.highCut.max ? ctx.sampleRate / 2 : Math.min(get('highCut'), ctx.sampleRate / 2));
    },
  };
}

/** What an EQ does at each pitch, in dB, for drawing it. */
export function eqCurve(settings: Settings | undefined, pitches: Float32Array<ArrayBuffer>) {
  const { bands, shape } = equalizer(new OfflineAudioContext(1, 1, 44100));
  shape(param => settings?.[param] ?? PARAMS[param].plain, (param, value) => {
    param.value = value;
  });
  const total = new Float32Array(pitches.length);
  const [gain, phase] = [new Float32Array(pitches.length), new Float32Array(pitches.length)];
  for (const band of bands) {
    band.getFrequencyResponse(pitches, gain, phase);
    gain.forEach((each, i) => {
      total[i]! += 20 * Math.log10(Math.max(1e-5, each));
    });
  }
  return total;
}

/** Moves a setting without a click. A take rendered ahead of time has nothing playing yet, so it's set at once. */
const mover = (ctx: BaseAudioContext, seconds: number) => (param: AudioParam, value: number) => {
  if (seconds > 0) param.setTargetAtTime(value, ctx.currentTime, seconds);
  else param.value = value;
};
export type Heard = { dry: boolean; wet: boolean };
const BOTH: Heard = { dry: true, wet: true };

/**
 * A track's way out: EQ, then compression, then its level. What it sends to the reverb has the same EQ and level but
 * isn't compressed. At its plain settings it changes nothing.
 */
function channel(ctx: BaseAudioContext, id: Strip, out: AudioNode, reverb?: AudioNode) {
  const eq = equalizer(ctx);
  const squeeze = new DynamicsCompressorNode(ctx, { threshold: -30, knee: 0, ratio: 1, attack: 0.02, release: 0.25 });
  // Browsers turn a compressed sound up, so more always seems better. This takes that back, and compression only holds back.
  const even = new GainNode(ctx);
  const level = new GainNode(ctx, { gain: 1 });
  eq.output.connect(squeeze).connect(even).connect(level).connect(out);
  const wetEq = reverb && equalizer(ctx);
  const send = new GainNode(ctx, { gain: plain(id, 'reverb') / 100 });
  if (reverb && wetEq) wetEq.output.connect(send).connect(reverb);
  return {
    dry: eq.input as AudioNode,
    wet: (wetEq?.input ?? send) as AudioNode,
    level,
    squeeze: squeeze as DynamicsCompressorNode | null,
    shape(mix: SceneMix | undefined, seconds = 0.03, heard = BOTH) {
      const to = mover(ctx, seconds);
      const get = (param: Param) => setting(mix, id, param);
      eq.shape(get, to);
      wetEq?.shape(get, to);
      to(squeeze.threshold, get('threshold'));
      to(squeeze.ratio, get('ratio'));
      to(even.gain, 10 ** ((0.6 * get('threshold') * (1 - 1 / get('ratio'))) / 20));
      to(squeeze.attack, get('attack') / 1000);
      to(squeeze.release, get('release') / 1000);
      to(level.gain, heard.dry ? loudness(get('level')) : 0);
      to(send.gain, heard.wet ? (loudness(get('level')) * get('reverb')) / 100 : 0);
    },
  };
}

/** The one street every track sounds in. */
function space(ctx: BaseAudioContext, out: AudioNode) {
  const input = new GainNode(ctx, { gain: 1 });
  // The pause before the room answers. Gliding a delay's time bends the pitch of everything passing through it, so a
  // new pause is a second line that takes over, as a new room does below.
  const pause = new GainNode(ctx, { gain: 1 });
  let line: { seconds: number; delay: DelayNode; fade: GainNode } | null = null;
  const wait = (seconds: number) => {
    if (line && Math.abs(line.seconds - seconds) < 0.0005) return;
    const delay = new DelayNode(ctx, { maxDelayTime: PARAMS.delay.max / 1000, delayTime: seconds });
    const fade = new GainNode(ctx, { gain: line ? 0 : 1 });
    input.connect(delay).connect(fade).connect(pause);
    const old = line;
    line = { seconds, delay, fade };
    if (!old) return;
    fade.gain.setTargetAtTime(1, ctx.currentTime, 0.04);
    old.fade.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    setTimeout(() => {
      input.disconnect(old.delay);
      old.fade.disconnect();
    }, 600);
  };
  const eq = equalizer(ctx);
  const level = new GainNode(ctx, { gain: 1 });
  eq.output.connect(level).connect(out);
  let now: { size: number; room: ConvolverNode; fade: GainNode } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Each length of room is made once and kept: making one takes the page a tenth of a second or more, which would
  // stall a change of light halfway through its fade. The ones not heard are left unconnected.
  const rooms = new Map<number, { size: number; room: ConvolverNode; fade: GainNode }>();
  const roomOf = (size: number) => {
    let made = rooms.get(size);
    if (!made) {
      const room = new ConvolverNode(ctx, { buffer: stoneStreet(ctx.sampleRate, size) });
      const fade = new GainNode(ctx, { gain: 0 });
      room.connect(fade).connect(eq.input);
      made = { size, room, fade };
      rooms.set(size, made);
    }
    return made;
  };
  const unheard = new Map<number, ReturnType<typeof setTimeout>>();
  const build = (size: number) => {
    if (now?.size === size) return;
    const next = roomOf(size);
    clearTimeout(unheard.get(size));
    if (now?.room !== next.room) pause.connect(next.room);
    const old = now;
    now = next;
    if (!old) {
      next.fade.gain.value = 1;
      return;
    }
    // One length gives way to the other, since changing it in place would click.
    next.fade.gain.setTargetAtTime(1, ctx.currentTime, 0.06);
    old.fade.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    unheard.set(
      old.size,
      setTimeout(() => {
        if (now !== old) pause.disconnect(old.room);
      }, 600),
    );
  };
  /** Makes the rooms for these lengths ahead, one at a time while the page is quiet. */
  const prepare = (sizes: number[]) => {
    const soon = globalThis.requestIdleCallback ?? ((then: () => void) => setTimeout(then, 1200));
    const left = sizes.filter(size => !rooms.has(size));
    if (!left.length) return;
    soon(() => {
      roomOf(left[0]!);
      prepare(left.slice(1));
    });
  };
  return {
    dry: input as AudioNode,
    wet: input as AudioNode,
    level,
    squeeze: null as DynamicsCompressorNode | null,
    shape(mix: SceneMix | undefined, seconds = 0.03, heard = BOTH) {
      const to = mover(ctx, seconds);
      const get = (param: Param) => setting(mix, 'reverb', param);
      eq.shape(get, to);
      wait(get('delay') / 1000);
      to(level.gain, heard.dry ? loudness(get('level')) : 0);
      clearTimeout(timer);
      if (!now) build(get('size'));
      else if (now.size !== get('size')) timer = setTimeout(() => build(get('size')), 120);
    },
    prepare,
  };
}

export type Channel = ReturnType<typeof channel>;

/** Every track's way to `street`, through the reverb and the scene's own settings. Touch goes straight to `near`. */
export function mixer(ctx: BaseAudioContext, street: AudioNode, near: AudioNode, scenes: (SceneMix | undefined)[] = []): Record<Strip, Channel> {
  const all = channel(ctx, 'all', street);
  const reverb = space(ctx, all.dry);
  // The rooms these scenes will ask for, made ahead so a change of scene never waits for one
  reverb.prepare(scenes.map(scene => setting(scene, 'reverb', 'size')));
  const track = (id: Track) => channel(ctx, id, all.dry, reverb.dry);
  return { street: track('street'), rain: track('rain'), passing: track('passing'), guitar: track('guitar'), touch: channel(ctx, 'touch', near), reverb, all };
}

/** One recording's way into its track, with its own level, tone and share of the reverb. */
export function soundInto(ctx: BaseAudioContext, id: SoundId, into: Into) {
  const [dry, wet] = [0, 1].map(() => new BiquadFilterNode(ctx, { type: 'lowpass', frequency: ctx.sampleRate / 2, Q: -3 })) as [BiquadFilterNode, BiquadFilterNode];
  const [level, send] = [new GainNode(ctx), new GainNode(ctx)];
  dry.connect(level).connect(into.dry);
  wet.connect(send).connect(into.wet);
  return {
    dry: dry as AudioNode,
    wet: wet as AudioNode,
    shape(mix: SceneMix | undefined, seconds = 0) {
      const to = mover(ctx, seconds);
      const get = (param: Param) => setting(mix, id, param);
      const top = get('highCut') >= PARAMS.highCut.max ? ctx.sampleRate / 2 : get('highCut');
      to(dry.frequency, top);
      to(wet.frequency, top);
      to(level.gain, loudness(get('level')));
      to(send.gain, (loudness(get('level')) * get('send')) / 100);
      return this;
    },
  };
}
