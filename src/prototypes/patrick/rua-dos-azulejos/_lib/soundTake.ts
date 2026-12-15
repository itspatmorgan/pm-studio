// The Sound view's takes. The street decides when things happen at random, so a moment heard there never comes again.
// A take is the same street with its sounds at set times, so a note at 0:42 means the same instant to everyone.
import { BEDS, MOMENTS, PHRASES, TOUCH, kiln } from './streetSound';
import { BREATH, SCENES, hush, playBedOnce, playGuitar, playMoment, stoneStreet, type Layer, type Mix } from './soundMix';

export type Clip = { layer: Layer; url: string; label: string; at: number; gain?: number; side?: number; from?: number; seconds: number };
export type Take = { id: string; label: string; mix: keyof Mix; layers: Layer[]; seconds: number; clips: Clip[] };

const RATE = 44100;
const [birdsong, quarter, tram, flute, hour] = ['birdsong', 'quarter bells', 'tram', 'knife sharpener', 'hour bells'].map(
  id => MOMENTS.find(moment => moment.id === id)!,
);
const moment = (from: (typeof MOMENTS)[number], label: string, at: number, seconds: number, side: number, pick = 0): Clip => ({
  // Halfway between the quietest and loudest the street plays it.
  layer: 'passing', url: from.urls[pick]!, label, at, seconds, side, gain: from.gain * 0.875,
});
const phrase = (n: number, at: number): Clip => ({
  layer: 'guitar', url: PHRASES[n]!, label: `Guitar, phrase ${n + 1}`, at, seconds: [7.2, 16.3, 8.7][n]!,
});
const bed = (mix: 'day' | 'evening' | 'night'): Clip => ({
  layer: 'street', url: BEDS[SCENES[mix].bed], label: mix === 'day' ? 'Morning street' : 'Evening street', at: 0, seconds: 120,
});

const touches = ['Tile scrapes', 'Tile lifts', 'Tile set down 1', 'Tile set down 2', 'Clink 1', 'Clink 2', 'Brush 1', 'Brush 2', 'Brush 3', 'Brush 4', 'Brush 5'];
const loud = [0.35, 0.4, 0.5, 0.5, 0.16, 0.16, 0.3, 0.3, 0.3, 0.3, 0.3];

export const TAKES: Take[] = [
  {
    id: 'day', label: 'Day', mix: 'day', layers: ['street', 'passing', 'echo'], seconds: 120,
    clips: [bed('day'), moment(birdsong!, 'Birdsong 1', 8, 8, -0.5), moment(quarter!, 'Quarter bells', 24, 11.5, 0.5), moment(tram!, 'Tram', 42, 37, -0.4), moment(flute!, 'Knife sharpener', 84, 10, 0.5), moment(birdsong!, 'Birdsong 2', 98, 8.6, 0.4, 1), moment(birdsong!, 'Birdsong 3', 111, 4.4, -0.4, 2)],
  },
  {
    id: 'golden', label: 'Golden hour', mix: 'day', layers: ['street', 'passing', 'guitar', 'echo'], seconds: 120,
    clips: [bed('day'), phrase(0, 8), moment(birdsong!, 'Birdsong 1', 22, 8, 0.5), phrase(1, 40), moment(quarter!, 'Quarter bells', 64, 11.5, -0.5), phrase(2, 88), moment(birdsong!, 'Birdsong 2', 104, 8.6, 0.4, 1)],
  },
  {
    id: 'dusk', label: 'Blue hour', mix: 'evening', layers: ['street', 'passing', 'guitar', 'echo'], seconds: 120,
    clips: [bed('evening'), phrase(0, 8), moment(hour!, 'Hour bells', 20, 21.4, 0.5), phrase(1, 46), moment(tram!, 'Tram', 66, 37, -0.4), phrase(2, 107)],
  },
  {
    id: 'night', label: 'Night', mix: 'night', layers: ['street', 'passing', 'guitar', 'echo'], seconds: 120,
    clips: [bed('night'), phrase(1, 8), moment(hour!, 'Hour bells', 32, 21.4, -0.5), phrase(2, 60), moment(quarter!, 'Quarter bells', 78, 11.5, 0.5), phrase(0, 102)],
  },
  {
    id: 'touch', label: 'Tiles and kiln', mix: 'touch', layers: ['touch'], seconds: 26,
    clips: [
      ...TOUCH.map((url, i): Clip => ({ layer: 'touch', url, label: touches[i]!, at: 0.5 + i * 1.5, seconds: 0.8, gain: loud[i] })),
      { layer: 'touch', url: kiln, label: 'Kiln', at: 17.5, seconds: 8, gain: 0.7, from: 1 },
    ],
  },
];

export const LAYERS: Record<Layer, { label: string; about: string }> = {
  street: { label: 'Street', about: 'The recording underneath' },
  passing: { label: 'Passing by', about: 'Bells, tram, birds' },
  guitar: { label: 'Guitar', about: 'One player, down the street' },
  echo: { label: 'Echo', about: 'Off the houses' },
  touch: { label: 'Touch', about: 'Tiles, brush, kiln' },
};

/** Which recordings a moment in a take comes from, and how far into each, so a note leads back to the file. */
export function soundsAt(take: Take, layer: Layer | 'mix', at: number, lengths: Map<string, number>) {
  return take.clips
    .filter(clip => (layer === 'mix' || clip.layer === layer || (layer === 'echo' && clip.layer !== 'street')) && at >= clip.at && at < clip.at + clip.seconds)
    .map(clip => {
      const loop = clip.layer === 'street' ? (lengths.get(clip.url) ?? Infinity) - 6 : Infinity;
      const into = ((at - clip.at) % loop) + (clip.from ?? 0);
      return { sound: clip.url.split('/').pop()!.split('?')[0]!, at: Math.round(into * 1000) / 1000 };
    });
}

/** A steady source of chance, so the echo is the same every time a take is made. */
function chance(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Plays a take through the street's own mix, from the near end of the street, and returns each layer on its own. */
export async function renderTake(take: Take, load: (url: string) => Promise<AudioBuffer>): Promise<Map<Layer, AudioBuffer>> {
  const buffers = new Map(await Promise.all([...new Set(take.clips.map(clip => clip.url))].map(async url => [url, await load(url)] as const)));
  const ctx = new OfflineAudioContext(take.layers.length * 2, take.seconds * RATE, RATE);
  const merger = new ChannelMergerNode(ctx, { numberOfInputs: take.layers.length * 2 });
  merger.connect(ctx.destination);
  const layers = new Map<Layer, GainNode>(
    take.layers.map((layer, i) => {
      const out = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' });
      const sides = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 });
      out.connect(sides);
      sides.connect(merger, 0, i * 2);
      sides.connect(merger, 1, i * 2 + 1);
      return [layer, out];
    }),
  );
  const echoes = new ConvolverNode(ctx, { buffer: stoneStreet(RATE, chance(7)) });
  if (layers.has('echo')) echoes.connect(layers.get('echo')!);

  const street = new GainNode(ctx, { gain: 1 });
  if (layers.has('street')) street.connect(layers.get('street')!);
  for (const clip of take.clips) {
    const buffer = buffers.get(clip.url)!;
    const out = layers.get(clip.layer)!;
    if (clip.layer === 'street') {
      const level = new GainNode(ctx, { gain: SCENES[take.mix as keyof typeof SCENES].gain });
      level.connect(street);
      for (let at = 0; at < take.seconds; ) at = playBedOnce(ctx, buffer, level, at, 0);
    } else if (clip.layer === 'guitar') {
      hush(street.gain, true, clip.at - BREATH);
      hush(street.gain, false, clip.at + buffer.duration - 3);
      playGuitar(ctx, buffer, 0, clip.at, out, echoes);
    } else if (clip.layer === 'passing') {
      playMoment(ctx, buffer, { gain: clip.gain!, pan: clip.side! }, clip.at, out, echoes);
    } else {
      const source = new AudioBufferSourceNode(ctx, { buffer });
      source.connect(new GainNode(ctx, { gain: clip.gain })).connect(out);
      source.start(clip.at, clip.from ?? 0, clip.seconds);
    }
  }
  const all = await ctx.startRendering();
  return new Map(
    take.layers.map((layer, i) => {
      const stem = new AudioBuffer({ numberOfChannels: 2, length: all.length, sampleRate: RATE });
      stem.copyToChannel(all.getChannelData(i * 2), 0);
      stem.copyToChannel(all.getChannelData(i * 2 + 1), 1);
      return [layer, stem];
    }),
  );
}
