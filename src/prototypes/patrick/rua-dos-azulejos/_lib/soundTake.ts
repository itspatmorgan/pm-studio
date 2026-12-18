// The Sound view's takes. The street decides when things happen at random, so a moment heard there never comes again.
// A take is the same street with its sounds at set times, so 0:42 means the same instant to everyone.
import { BEDS, MOMENTS, SOUNDS, TOUCH } from '../_data/streetSounds';
import { rainSound } from './rainSound';
import { BEDS_IN_RAIN, BREATH, LIGHTS, RAIN_AT, hush, playBedOnce, playGuitar, playMoment, type Bed, type Light, type Mix, type SoundId, type Strip, type Track } from './soundMix';

export type Clip = { track: Track; id: SoundId | Bed | 'rain'; label: string; at: number; seconds: number; gain?: number; side?: number; from?: number };
export type Take = { id: keyof Mix; label: string; tracks: Track[]; strips: Strip[]; seconds: number; clips: Clip[] };
/** A clip made ready to play: what's heard straight on the first two channels, and what the reverb gets on the next two. `recording` is how long the whole file is. */
export type Part = { clip: Clip; buffer: AudioBuffer; recording: number };

const RATE = 44100;
/** The rain has no file: it's made in code (rainSound.ts), so it's named for what it is. */
export const urlOf = (id: Clip['id']) => (id === 'rain' ? 'rain' : id in SOUNDS ? SOUNDS[id as SoundId] : BEDS[id as Bed]);
/** A light's take with rain falling through it, as the street plays it while it rains. */
export const withRain = (take: Take): Take =>
  take.id in LIGHTS && !take.clips.some(clip => clip.track === 'rain')
    ? {
        ...take,
        tracks: ['street', 'rain', ...take.tracks.filter(track => track !== 'street')],
        strips: ['street', 'rain', ...take.strips.filter(strip => strip !== 'street')],
        clips: [...take.clips, { track: 'rain', id: 'rain', label: 'Rain', at: 0, seconds: take.seconds }],
      }
    : take;
let rain: Promise<AudioBuffer> | null = null;
const moment = (id: SoundId, label: string, at: number, seconds: number, side: number): Clip => ({
  // Halfway between the quietest and loudest the street plays it.
  track: 'passing', id, label, at, seconds, side, gain: MOMENTS.find(each => each.sounds.includes(id))!.gain * 0.875,
});
const PHRASE_SECONDS = { 'guitar-1': 7.1, 'guitar-2': 16.2, 'guitar-3': 8.6, 'guitarra-1': 15.4, 'guitarra-2': 13.4, 'guitarra-3': 15.6 };
const phrase = (id: keyof typeof PHRASE_SECONDS, at: number): Clip => ({
  track: 'guitar', id, label: `${id.startsWith('guitarra') ? 'Guitarra' : 'Guitar'} ${id.slice(-1)}`, at, seconds: PHRASE_SECONDS[id],
});
const bed = (light: Light): Clip => ({ track: 'street', id: LIGHTS[light].bed, label: LIGHTS[light].bed === 'morning' ? 'Morning street' : 'Evening street', at: 0, seconds: 120 });

const touches = ['Tile scrapes', 'Tile lifts', 'Tile set down 1', 'Tile set down 2', 'Clink 1', 'Clink 2', 'Brush 1', 'Brush 2', 'Brush 3', 'Brush 4', 'Brush 5'];
const loud = [0.35, 0.4, 0.5, 0.5, 0.16, 0.16, 0.3, 0.3, 0.3, 0.3, 0.3];
const street = { seconds: 120, tracks: ['street', 'passing', 'guitar'] as Track[], strips: ['street', 'passing', 'guitar', 'reverb', 'all'] as Strip[] };

export const TAKES: Take[] = [
  {
    ...street, id: 'day', label: 'Day',
    clips: [bed('day'), phrase('guitar-1', 8), moment('bird-1', 'Birdsong 1', 17, 8, -0.5), moment('quarter', 'Quarter bells', 27, 11.5, 0.5), phrase('guitarra-3', 42), moment('tram', 'Tram', 60, 37, -0.4), moment('bird-2', 'Birdsong 2', 88, 8.6, 0.4), moment('flute', 'Knife sharpener', 98, 10, 0.5), phrase('guitar-3', 110), moment('bird-3', 'Birdsong 3', 39, 4.4, -0.4)],
  },
  {
    ...street, id: 'golden', label: 'Golden hour',
    clips: [bed('golden'), phrase('guitarra-2', 8), moment('bird-1', 'Birdsong 1', 22, 8, 0.5), phrase('guitar-2', 40), moment('quarter', 'Quarter bells', 64, 11.5, -0.5), phrase('guitarra-1', 88), moment('bird-2', 'Birdsong 2', 104, 8.6, 0.4)],
  },
  {
    ...street, id: 'dusk', label: 'Blue hour',
    clips: [bed('dusk'), phrase('guitar-1', 8), moment('hour', 'Hour bells', 20, 21.4, 0.5), phrase('guitarra-1', 46), moment('tram', 'Tram', 66, 37, -0.4), phrase('guitar-3', 107)],
  },
  {
    ...street, id: 'night', label: 'Night',
    clips: [bed('night'), phrase('guitarra-2', 8), moment('hour', 'Hour bells', 32, 21.4, -0.5), phrase('guitarra-3', 60), moment('quarter', 'Quarter bells', 78, 11.5, 0.5), phrase('guitar-1', 102)],
  },
  {
    id: 'touch', label: 'Tiles and kiln', tracks: ['touch'], strips: ['touch'], seconds: 26,
    clips: [
      ...TOUCH.map((id, i): Clip => ({ track: 'touch', id, label: touches[i]!, at: 0.5 + i * 1.5, seconds: 0.8, gain: loud[i] })),
      { track: 'touch', id: 'kiln', label: 'Kiln', at: 17.5, seconds: 8, gain: 0.7, from: 1 },
    ],
  },
];

export const NAMES: Record<Strip, { label: string; about: string }> = {
  street: { label: 'Street', about: 'The recording underneath' },
  rain: { label: 'Rain', about: 'Made in code, heard while it rains' },
  passing: { label: 'Passing by', about: 'Bells, tram, birds' },
  guitar: { label: 'Guitar', about: 'One player, down the street' },
  touch: { label: 'Touch', about: 'Tiles, brush, kiln' },
  reverb: { label: 'Reverb', about: 'The sound off the houses, shared by every track' },
  all: { label: 'Whole scene', about: 'Everything on the street, together' },
};

/** Which recordings a moment in a take comes from, and how far into each, so a note leads back to the file. */
export function soundsAt(take: Take, track: Track | 'mix', at: number, parts: Part[]) {
  return take.clips
    .filter(clip => (track === 'mix' || clip.track === track) && at >= clip.at && at < clip.at + clip.seconds)
    .map(clip => {
      // A bed starts again under its own last seconds.
      const recording = parts.find(part => part.clip === clip)?.recording ?? Infinity;
      const loop = clip.track === 'street' ? recording - 6 : clip.track === 'rain' ? recording : Infinity;
      return { sound: urlOf(clip.id).split('/').pop()!.split('?')[0]!, at: Math.round((((at - clip.at) % loop) + (clip.from ?? 0)) * 1000) / 1000 };
    });
}

/** Plays each clip as the street would, heard from its near end, up to where the mix takes over. */
export async function prepare(take: Take, load: (url: string) => Promise<AudioBuffer>): Promise<Part[]> {
  return Promise.all(
    take.clips.map(async clip => {
      const buffer = clip.track === 'rain' ? await (rain ??= rainSound(new OfflineAudioContext(2, 1, RATE))) : await load(urlOf(clip.id));
      const ctx = new OfflineAudioContext(4, Math.ceil(Math.min(clip.seconds, take.seconds - clip.at) * RATE), RATE);
      const merger = new ChannelMergerNode(ctx, { numberOfInputs: 4 });
      merger.connect(ctx.destination);
      const into = (first: number) => {
        const input = new GainNode(ctx, { channelCount: 2, channelCountMode: 'explicit' });
        const sides = new ChannelSplitterNode(ctx, { numberOfOutputs: 2 });
        input.connect(sides);
        sides.connect(merger, 0, first);
        sides.connect(merger, 1, first + 1);
        return input;
      };
      const [dry, wet] = [into(0), into(2)];
      if (clip.track === 'street') {
        const raining = take.clips.some(each => each.track === 'rain');
        const level = new GainNode(ctx, { gain: LIGHTS[take.id as Light].gain * (raining ? BEDS_IN_RAIN : 1) });
        level.connect(dry);
        level.connect(wet);
        const bedLevel = new GainNode(ctx);
        bedLevel.connect(level);
        for (let at = 0; at < take.seconds; ) at = playBedOnce(ctx, buffer, bedLevel, at, 0);
        for (const { at, id } of take.clips.filter(each => each.track === 'guitar')) {
          hush(bedLevel.gain, true, at - BREATH);
          hush(bedLevel.gain, false, at + (await load(urlOf(id))).duration - 3);
        }
      } else if (clip.track === 'rain') {
        const source = new AudioBufferSourceNode(ctx, { buffer, loop: true });
        const level = new GainNode(ctx, { gain: RAIN_AT[take.id as Light] });
        source.connect(level);
        level.connect(dry);
        level.connect(wet);
        source.start(0);
      } else if (clip.track === 'guitar') playGuitar(ctx, buffer, 0, 0, { dry, wet });
      else if (clip.track === 'passing') playMoment(ctx, buffer, { gain: clip.gain!, pan: clip.side! }, 0, { dry, wet });
      else {
        const source = new AudioBufferSourceNode(ctx, { buffer });
        source.connect(new GainNode(ctx, { gain: clip.gain })).connect(dry);
        source.start(0, clip.from ?? 0, clip.seconds);
      }
      return { clip, buffer: await ctx.startRendering(), recording: buffer.duration };
    }),
  );
}
