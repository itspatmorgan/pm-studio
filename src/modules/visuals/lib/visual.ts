import type { FormatId } from './formats';

// What a view says about itself as a visual's version, exported beside its default export:
//   export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'selected' });
// A file declares its own facts, as a view declares /** @lofi */: a board, a render, the Visuals pages and an agent read
// them here. A view without `visual` is an ordinary view, not a visual. The visual itself is the folder its versions are
// in (src/visuals/<project>/<visual>/v01.tsx…), named by the folder's name, like any folder in a prototype.
export type VisualMeta = {
  /** The format it's composed at first: where boards, thumbnails and a link to it draw it. */
  format: FormatId;
  /** Other formats the same idea ships at, such as a share card's social post: each one its visual type uses. The view draws
   *  whichever useFormat(visual) returns, so one version covers every size and the versions stay one story. */
  alsoAt?: FormatId[];
  /** The visual type (visualTypes.ts), which sets the formats it may take. Every version of a visual names the same one. */
  type: string;
  /** Where this version stands: picked ('selected') or 'rejected'. Absent while it's in the running. A visual has one pick. */
  status?: 'selected' | 'rejected';
  /** The day this version went live where the visual is used ('2026-12-21'). It's a record rather than a decision, so it stays
   *  when a later version is picked; the latest one is what's public now. */
  published?: string;
  /** What the next version should change from this one, in a sentence or two. */
  direction?: string;
  /** Where this version is in use, such as 'itspatmorgan.com/work': it's the one the design system and the site draw now.
   *  At most one version of a visual is live. It moves to another only when that one is put to use (the use-visuals
   *  skill), so the pick and what ships can differ while a new version is explored. Absent on every version until one is. */
  live?: string;
  /** Moving visuals: how long one loop runs, so a render records a whole one. Absent for a still. */
  loop?: { seconds: number };
  /** For a still of a moving visual (a poster, reduced motion): the moment that tells the story on its own, in seconds. */
  still?: number;
  /** A film's version: where each format's film (.mp4) or storyboard (.json) plays from, /films/<film>/<file>. `Video` and
   *  `Storyboard` show it, and Save to cloud keeps it. */
  film?: Partial<Record<FormatId, string>>;
};

export const defineVisual = (meta: VisualMeta): VisualMeta => meta;
