// A video's file is OpenTimelineIO (.otio), the open format editors exchange cuts in: https://opentimelineio.readthedocs.io.
// Its clips say what plays when. It has no words for a move of the camera, or for a video's versions, so those are Studio's: in the
// edit's own script and dials.json, and under `metadata.studio`, where the format keeps what belongs to one tool. The clips are
// written from the edit each time it's set, so another editor can open the cut; the video is always made from the edit.
import type { Setting } from './dials.ts';

/** The video each time it was finished, or set by hand to be finished later. */
export type VideoVersion = {
  name: string;
  /** Why it was made. */
  note?: string;
  /** Only ever `false`: it was set by hand in the studio, and no video has been made of it yet. */
  finished?: false;
  /** How it was last set by hand in the studio, until a video is made of that. The newest one's edit is set this way too. */
  setting?: Setting;
};
export type VideoFile = {
  /** The folder of the edit it plays, from this file: `_film/launch/hero/wide`, or `../_film/launch/hero/wide`. */
  edit: string;
  /** Oldest first. */
  versions: VideoVersion[];
  /** The version that's played everywhere, when it isn't the newest that's finished. */
  current?: string;
};
/** Something that plays for a while: `from` is where in its footage it starts, and `at` where in the video. All in seconds. */
export type Clip = { name: string; kind: 'Video' | 'Audio'; file: string; from: number; at: number; length: number };
/** A clip as the timeline draws it: what happens in it, and what to draw it with. */
export type Shown = Clip & {
  /** Which shot of the edit it is. */
  id?: string;
  /** What it's called: the edit's `data-name`, or the dial that sets how long it is. */
  called?: string;
  about?: string;
  /** Its footage, as `count` small pictures side by side, one every so many seconds. */
  strip?: { src: string; every: number; count: number };
  /** A still picture. */
  picture?: string;
  /** Where to ask how loud its recording is as it goes (Peaks). */
  peaks?: string;
  /** The dial that says how long it lasts, if one does, so its end can be dragged. */
  trims?: string;
};
/** How loud a recording is, from 0 to 100 of its loudest, so many times a second. */
export type Peaks = { rate: number; loud: number[] };

type Json = Record<string, unknown>;
type Timeline = Json & { metadata?: Json & { studio?: { id?: string } & Partial<VideoFile> }; tracks?: Json & { children?: unknown[] } };

// Frames of a video. Every time in the file is a whole number of them.
const RATE = 60;
const time = (seconds: number) => ({ OTIO_SCHEMA: 'RationalTime.1', rate: RATE, value: Math.round(seconds * RATE) });
const range = (start: number, length: number) => ({ OTIO_SCHEMA: 'TimeRange.1', start_time: time(start), duration: time(length) });
const EDIT = /^(?:\.\.\/)*(?:[\w-]+\/)*_film\/(?:[\w-]+\/)+(?:wide|screen|square|tall)$/;

/** The folder of a video's edit, from its prototype, given where the video's file is there. Nothing when that's outside it. */
export function editAt(video: string, edit: string): string | undefined {
  const at = video.split('/').slice(0, -1);
  for (const name of edit.split('/')) {
    if (name !== '..') at.push(name);
    else if (at.pop() === undefined) return;
  }
  return at.join('/');
}

export function problemsOf(source: string): string[] {
  let file: Timeline;
  try {
    file = JSON.parse(source) as Timeline;
  } catch (error) {
    return [`it isn't valid JSON (${(error as Error).message}).`];
  }
  if (!file || typeof file !== 'object' || !String(file.OTIO_SCHEMA).startsWith('Timeline.')) return ['a video is an OpenTimelineIO timeline ("OTIO_SCHEMA": "Timeline.1").'];
  const { edit, versions, current } = file.metadata?.studio ?? {};
  const problems: string[] = [];
  if (typeof edit !== 'string' || !EDIT.test(edit)) problems.push('"metadata.studio.edit" is the folder of its edit, from this file, such as "_film/launch/hero/wide".');
  const listed = versions === undefined || (Array.isArray(versions) && versions.every(({ name, note, finished, setting } = {} as VideoVersion) => /^v\d+$/.test(name) && (note === undefined || typeof note === 'string') && (finished === undefined || finished === false) && (setting === undefined || (setting !== null && typeof setting === 'object'))));
  if (!listed) problems.push('"metadata.studio.versions" is a list of { name, note }, such as { "name": "v02", "note": "Slower, so it can be read" }.');
  else if (current !== undefined && !versions?.some(({ name, finished }) => name === current && finished !== false)) problems.push('"metadata.studio.current" is the name of one of its finished versions.');
  if (!file.tracks || typeof file.tracks !== 'object') problems.push('"tracks" is an OpenTimelineIO Stack.');
  return problems;
}

export function parseVideo(source: string): VideoFile | null {
  if (problemsOf(source).length) return null;
  const file = JSON.parse(source) as Timeline;
  const { edit, versions = [], current } = file.metadata!.studio!;
  return { edit: edit!, versions, current };
}

/** The version that's played everywhere: the newest that's finished, unless an older one was made current. */
export const currentOf = ({ versions, current }: VideoFile) => versions.find(({ name }) => name === current) ?? versions.findLast(({ finished }) => finished !== false);

/** The version after a video's newest, such as v04. */
export const versionAfter = (newest?: string) => `v${String(Number(newest?.slice(1) ?? 0) + 1).padStart(2, '0')}`;

/** The video with one of its versions set another way. */
export const savedIn = (video: VideoFile, name: string, setting: Setting): VideoFile => ({ ...video, versions: video.versions.map(version => (version.name === name ? { ...version, setting } : version)) });

/** The video with a version more, set by hand and not finished yet. The newest before it was set as the edit was (`was`), and keeps that if no video was made of it. */
export function savedAsNew(video: VideoFile, name: string, setting: Setting, was: Setting): VideoFile {
  const newest = video.versions.at(-1);
  const { versions } = newest?.setting ? savedIn(video, newest.name, was) : video;
  return { ...video, versions: [...versions, { name, finished: false, setting }] };
}

/** The video with a version finished: one that was only set until now, or one more. It's current from then on. */
export function finishedAs(video: VideoFile, version: VideoVersion): VideoFile {
  const versions = video.versions.map(each => {
    // What was changed by hand since the last one was finished is in this one.
    if (each !== video.versions.at(-1) || each.finished === false) return each;
    const { setting: _, ...rest } = each;
    return rest;
  });
  const note = version.note ?? versions.find(({ name }) => name === version.name)?.note;
  return { ...video, versions: [...versions.filter(({ name }) => name !== version.name), { name: version.name, ...(note && { note }) }], current: undefined };
}

/** What a video's edit is kept under in `_film/`, from what its file is called: small letters, numbers and dashes, as folders are named there. */
export const folderFor = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'video';

/** A new video's file, before anything has been filmed. */
export const newVideo = (name: string, edit: string) =>
  `${JSON.stringify({ OTIO_SCHEMA: 'Timeline.1', name, metadata: { studio: { edit } }, tracks: { OTIO_SCHEMA: 'Stack.1', name: 'tracks', children: [] } }, null, 2)}\n`;

/** The file with what's in `video`, and the cut as `clips` have it. Whatever else is in the file stays. */
export function writeVideo(source: string, video: VideoFile, clips?: Clip[]): string {
  const file = JSON.parse(source) as Timeline;
  const next = {
    ...file,
    metadata: { ...file.metadata, studio: { ...file.metadata?.studio, ...video } },
    tracks: { ...file.tracks, ...(clips && { children: tracksOf(clips) }) },
  };
  return `${JSON.stringify(next, null, 2)}\n`;
}

/** Clips on tracks, each on the first of its kind that's free by then: a track plays one thing at a time, with gaps between. */
export function tracksOf(clips: Clip[]) {
  const tracks: { kind: Clip['kind']; end: number; children: object[] }[] = [];
  for (const clip of [...clips].sort((a, b) => a.at - b.at)) {
    let track = tracks.find(each => each.kind === clip.kind && Math.round(each.end * RATE) <= Math.round(clip.at * RATE));
    if (!track) tracks.push((track = { kind: clip.kind, end: 0, children: [] }));
    if (Math.round((clip.at - track.end) * RATE) > 0) track.children.push({ OTIO_SCHEMA: 'Gap.1', source_range: range(0, clip.at - track.end) });
    track.children.push({
      OTIO_SCHEMA: 'Clip.2',
      name: clip.name,
      source_range: range(clip.from, clip.length),
      media_references: { DEFAULT_MEDIA: { OTIO_SCHEMA: 'ExternalReference.1', target_url: clip.file } },
      active_media_reference_key: 'DEFAULT_MEDIA',
    });
    track.end = clip.at + clip.length;
  }
  // Pictures first, as an editor stacks them.
  return tracks.sort((a, b) => Number(a.kind === 'Audio') - Number(b.kind === 'Audio')).map(({ kind, children }, i) => ({ OTIO_SCHEMA: 'Track.1', name: `${kind} ${i + 1}`, kind, children }));
}

/** Its permanent ID, kept with the rest of what's Studio's. */
export const idIn = (source: string) => (JSON.parse(source) as Timeline).metadata?.studio?.id;
export function withId(source: string, id: string) {
  const file = JSON.parse(source) as Timeline;
  return `${JSON.stringify({ ...file, metadata: { ...file.metadata, studio: { ...file.metadata?.studio, id } } }, null, 2)}\n`;
}
