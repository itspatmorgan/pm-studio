// What the module says about a visual in a few words, the same wherever a card shows one. Plain functions, so the build and
// the browser share them.
import { FORMATS } from './lib/formats.ts';
import type { Visual, VisualType, VisualVersion } from './visuals.ts';

/** A version's name: v01 for launch-post/v01.tsx. */
export const fileOfVersion = (version: Pick<VisualVersion, 'path'>) =>
  version.path
    .split('/')
    .at(-1)!
    .replace(/\.tsx$/, '');

/** What it is: its visual type, or only that it's a visual when it has none, and its size: "Product scene · 1120×720". */
export const sizeAndType = (visual: Visual, visualType: VisualType | undefined) => {
  const format = FORMATS[visual.current.format];
  return `${visualType?.label ?? 'Visual'} · ${format.width}×${format.height}`;
};

/** Which version its card shows, whether it's the one in use, and how many there are: "v03, live · 8 versions", or
 *  "v04 · v03 live · 8 versions" while a newer one waits to be put to use. */
export const standingOf = ({ versions, current, live }: Visual) => {
  const name = fileOfVersion(current);
  return [
    live === current ? `${name}, live` : name,
    live && live !== current && `${fileOfVersion(live)} live`,
    `${versions.length} ${versions.length === 1 ? 'version' : 'versions'}`,
  ]
    .filter(Boolean)
    .join(' · ');
};
