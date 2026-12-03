import type { FormatId } from './formats';

// What a view says about itself as a visual's version, exported beside its default export:
//   export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'selected' });
// A file declares its own facts, as a view declares /** @lofi */: a board, a render, the Visuals pages and an agent read
// them here. A view without `visual` is an ordinary view, not a visual. The visual itself is the folder its versions are
// in (src/visuals/<project>/<visual>/v01.tsx…), named by the folder's name, like any folder in a prototype.
export type VisualMeta = {
  format: FormatId;
  /** The kind of visual (families.ts), which sets the formats it may take. Every version of a visual names the same one. */
  family: string;
  /** Where this version stands: picked ('selected') or 'rejected'. Absent while it's in the running. A visual has one pick. */
  status?: 'selected' | 'rejected';
  /** What the next version should change from this one, in a sentence or two. */
  direction?: string;
  /** Moving visuals: how long one loop runs, so a render records a whole one. Absent for a still. */
  loop?: { seconds: number };
  /** For a still of a moving visual (a poster, reduced motion): the moment that tells the story on its own, in seconds. */
  still?: number;
};

export const defineVisual = (meta: VisualMeta): VisualMeta => meta;
