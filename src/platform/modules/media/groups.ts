// How a prototype's hosted files are put together on its Media page: the ones made from an artifact by that artifact, so a
// video is one row whatever it's kept as, and the rest by the folder they're in, or by name when they're one thing in
// several files, such as a video in light and dark with its still. Plain data and pure functions.
import { nameFrom } from '#studio/files';
import type { HostedFile } from './node/files.ts';

export type Kind = 'video' | 'image' | 'sound' | 'other';
const KINDS: [Kind, RegExp][] = [
  ['video', /\.(?:mp4|m4v|mov|webm)$/i],
  ['image', /\.(?:jpe?g|png|webp|avif|gif|svg)$/i],
  ['sound', /\.(?:mp3|wav|m4a|ogg|aac|flac)$/i],
];
export const KIND_LABEL: Record<Kind, string> = { video: 'Video', image: 'Images', sound: 'Sound', other: 'Other' };
export const kindOf = (file: string): Kind => KINDS.find(([, ending]) => ending.test(file))?.[0] ?? 'other';

export type Group = {
  key: string;
  /** Made from one of the prototype's artifacts, or stored to use in one. */
  section: 'made' | 'stored';
  name: string;
  /** The artifact it was made from, by its permanent ID. */
  opens?: string;
  /** The version its files are of, when that's one. */
  version?: string;
  files: HostedFile[];
  size: number;
};

const basename = (at: string) => at.slice(at.lastIndexOf('/') + 1);

export const sizeOf = (files: readonly HostedFile[]) => files.reduce((sum, file) => sum + file.size, 0);

/** Whether something needs it: a file that uses it, or the module that made it saying why. */
export const inUse = ({ made, uses }: HostedFile) => Boolean(made?.needed) || uses.some(use => !use.mentions);
/** Stored, and nothing found that uses it. What was made from an artifact was kept on purpose. */
export const unused = (file: HostedFile) => !file.made && !inUse(file);

/** The largest first, and so is each one's files. */
export function groupsOf(files: readonly HostedFile[]): Group[] {
  const groups = new Map<string, HostedFile[]>();
  for (const file of files) {
    const inside = file.path.replace(/^(?:.*?\/)?hosted-media\//, '');
    const key = file.made
      ? `made:${file.made.from.path}`
      : inside.includes('/')
        ? inside.split('/')[0]!
        : `file:${inside.replace(/(?:-(?:dark|light))?\.\w+$/, '')}`;
    groups.set(key, [...(groups.get(key) ?? []), file]);
  }
  return [...groups]
    .map(([key, its]): Group => {
      const made = its[0]!.made;
      const versions = new Set(its.map(file => file.made?.version));
      const [version] = versions.size === 1 ? versions : [];
      const opens =
        its.find(file => file.made?.opens && !file.made.earlier)?.made?.opens ??
        its.find(file => file.made?.opens)?.made?.opens;
      return {
        key,
        section: made ? 'made' : 'stored',
        name:
          made?.from.name ??
          (!key.startsWith('file:')
            ? nameFrom(key)
            : its.length === 1
              ? basename(its[0]!.path)
              : key.slice('file:'.length)),
        ...(opens && { opens }),
        ...(version && { version }),
        files: its.toSorted((a, b) => b.size - a.size || a.path.localeCompare(b.path)),
        size: sizeOf(its),
      };
    })
    .sort((a, b) => b.size - a.size || a.name.localeCompare(b.name));
}

/** What a file is called in its group. */
export const nameIn = (group: Group, file: HostedFile) =>
  file.made?.name ?? file.path.replace(/^(?:.*?\/)?hosted-media\//, '').replace(`${group.key}/`, '');
