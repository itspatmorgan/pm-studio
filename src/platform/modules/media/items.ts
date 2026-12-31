// The rows of a prototype's Media page, and how they're found. A row is one thing a person would name, whatever number of
// files it's kept as: a version of a video with its web copy and still, or a photo in light and dark. Plain data and pure
// functions.
//
// Each is one of two kinds. A capture was saved from one of the prototype's artifacts, such as a finished video or a
// picture of a visual. An asset was stored to use in them, such as a photo or a sound.
import { nameFrom } from '#studio/files';
import type { HostedFile } from './node/files.ts';

export type Type = 'video' | 'image' | 'audio' | 'other';
const TYPES: [Type, RegExp][] = [
  ['video', /\.(?:mp4|m4v|mov|webm)$/i],
  ['image', /\.(?:jpe?g|png|webp|avif|gif|svg)$/i],
  ['audio', /\.(?:mp3|wav|m4a|ogg|aac|flac)$/i],
];
export const TYPE_LABEL: Record<Type, string> = { video: 'Video', image: 'Image', audio: 'Audio', other: 'Other' };
export const typeOf = (file: string): Type => TYPES.find(([, ending]) => ending.test(file))?.[0] ?? 'other';

export type Status = 'outdated' | 'older' | 'waiting';
export const STATUS: Record<Status, { label: string; about: string }> = {
  outdated: { label: 'Out of date', about: 'Its artifact has changed since this was saved.' },
  older: { label: 'Older version', about: 'Its artifact has a newer current version.' },
  waiting: { label: 'Not uploaded', about: 'Only on this computer so far.' },
};

export type Item = {
  key: string;
  kind: 'capture' | 'asset';
  name: string;
  type: Type;
  /** The version of its artifact that a capture is of. */
  version?: string;
  /** The artifact a capture was saved from: its path in the prototype, and its permanent ID while it's there. */
  from?: { path: string; opens?: string };
  /** Where it is in the prototype: a capture's artifact's folder, or an asset's own. Empty at the top. */
  folder: string;
  files: HostedFile[];
  size: number;
  statuses: Status[];
};

const basename = (at: string) => at.slice(at.lastIndexOf('/') + 1);
const dirname = (at: string) => at.slice(0, Math.max(0, at.lastIndexOf('/')));
const folderName = (at: string) => at.split('/').filter(Boolean).map(nameFrom).join(' / ');
const insideOf = (file: HostedFile) => file.path.replace(/^(?:.*?\/)?hosted-media\//, '');

export const sizeOf = (files: readonly HostedFile[]) => files.reduce((sum, file) => sum + file.size, 0);
export const usesOf = (files: readonly HostedFile[]) => [
  ...new Set(files.flatMap(file => file.uses.filter(use => !use.mentions).map(use => use.by))),
];

export function itemsOf(files: readonly HostedFile[]): Item[] {
  // What a file without a version goes with, such as the footage of a video.
  const current = new Map(
    files.flatMap(({ made }) => (made?.version && !made.earlier ? [[made.from.path, made.version] as const] : [])),
  );
  const items = new Map<string, HostedFile[]>();
  for (const file of files) {
    const { made } = file;
    const key = made
      ? `${made.from.path}@${made.version ?? current.get(made.from.path) ?? ''}`
      : file.path.replace(/(?:-(?:dark|light))?\.\w+$/, '');
    items.set(key, [...(items.get(key) ?? []), file]);
  }
  return [...items].map(([key, its]): Item => {
    const made = its.find(file => file.made?.version)?.made ?? its[0]!.made;
    const opens = its.find(file => file.made?.opens)?.made?.opens;
    const types = new Set(its.map(file => typeOf(file.path)));
    return {
      key,
      kind: made ? 'capture' : 'asset',
      name: made?.from.name ?? (its.length === 1 ? basename(its[0]!.path) : basename(key)),
      type: (['video', 'audio', 'image'] as const).find(type => types.has(type)) ?? 'other',
      ...(made?.version && { version: made.version }),
      ...(made && { from: { path: made.from.path, ...(opens && { opens }) } }),
      folder: folderName(dirname(made ? made.from.path : insideOf(its[0]!))),
      files: its.toSorted((a, b) => b.size - a.size || a.path.localeCompare(b.path)),
      size: sizeOf(its),
      statuses: [
        ...(its.some(file => file.made?.changed) ? (['outdated'] as const) : []),
        ...(its.some(file => file.made?.earlier) ? (['older'] as const) : []),
        ...(its.some(file => !file.stored) ? (['waiting'] as const) : []),
      ],
    };
  });
}

/** What a file is called among its item's. */
export const nameIn = (file: HostedFile) => file.made?.name ?? basename(file.path);

export const FACETS = ['type', 'folder', 'usage', 'status'] as const;
export type Facet = (typeof FACETS)[number];
export type Filters = Partial<Record<Facet, readonly string[]>>;
/** An item's values for a filter. */
export const valuesOf = (item: Item, facet: Facet): readonly string[] =>
  facet === 'type'
    ? [item.type]
    : facet === 'folder'
      ? [item.folder]
      : facet === 'usage'
        ? [usesOf(item.files).length ? 'used' : 'unused']
        : item.statuses;

/** The items with one of the values chosen in each filter, whose name, file names or folder have every word searched for. */
export function found(items: readonly Item[], filters: Filters, search = ''): Item[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    if (
      !FACETS.every(
        facet => !filters[facet]?.length || valuesOf(item, facet).some(value => filters[facet]!.includes(value)),
      )
    )
      return false;
    const text = [item.name, item.version, item.folder, ...item.files.map(file => file.path)].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
}

export type Column = 'name' | 'type' | 'folder' | 'usage' | 'size';
/** Whether a column starts with its largest, when it's first chosen. */
export const largestFirst = (column: Column) => column === 'size' || column === 'usage';
export function sorted(items: readonly Item[], column: Column, descending: boolean): Item[] {
  const byName = (a: Item, b: Item) =>
    a.name.localeCompare(b.name, undefined, { numeric: true }) || (a.version ?? '').localeCompare(b.version ?? '');
  const by: Record<Column, (a: Item, b: Item) => number> = {
    name: byName,
    type: (a, b) => TYPE_LABEL[a.type].localeCompare(TYPE_LABEL[b.type]),
    folder: (a, b) => a.folder.localeCompare(b.folder),
    usage: (a, b) => usesOf(a.files).length - usesOf(b.files).length,
    size: (a, b) => a.size - b.size,
  };
  return items.toSorted((a, b) => (descending ? -1 : 1) * by[column](a, b) || byName(a, b));
}
