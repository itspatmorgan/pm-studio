// Featuring on the front page board, from the app: Add to Featured and Remove from Featured on a visual's card
// menu (ProjectOverview.tsx), and Move earlier, Move later and Remove on a tile's menu on the board (Board.tsx). Each
// writes src/visuals/featured.json through the module's route (server.ts, featured), for the studio's Admins.
import { callModule, isAdmin, type Manifest } from '#studio/data';
import { toast } from '#studio/components';
import { data } from './shared.tsx';
import type { Visual } from './visuals.ts';

// Whether this person may change the board here: an Admin, in a running studio (the deployed site changes nothing).
export const canFeature = (me: string | null) => import.meta.env.DEV && isAdmin(me);

// Whether the visual is on the board: an entry names one of its versions.
export const isFeatured = (manifest: Manifest, visual: Visual) =>
  Boolean(data(manifest)?.featured.some(entry => visual.versions.some(version => version.studioId === entry.visual)));

// What the peek says, for featured.json: each field as new words, or null to follow the project again.
export type FeaturedWords = {
  line: string | null;
  title: string | null;
  summary: string | null;
  links: { label: string; href: string }[] | null;
};

// Resolves whether the change was saved.
export async function changeFeatured(
  change: { op: 'add' | 'remove' } | { op: 'move'; by: -1 | 1 } | { op: 'edit'; words: FeaturedWords },
  /** A visual, or a featured entry's own ID (featuredId). */
  what: Visual | string,
) {
  const version = typeof what === 'string' ? what : (what.selected ?? what.versions.at(-1))!.studioId;
  try {
    const result = (await callModule('visuals', 'featured', { ...change, version })) as { ok?: boolean; error?: string };
    if (!result?.ok) throw new Error(result?.error ?? 'Couldn’t change the front page.');
    if (change.op === 'add') toast.add({ title: 'Added to Featured' });
    if (change.op === 'remove') toast.add({ title: 'Removed from Featured' });
    if (change.op === 'edit') toast.add({ title: 'Saved' });
    return true;
  } catch (error) {
    toast.add({ type: 'error', title: error instanceof Error ? error.message : 'Couldn’t change the front page.' });
    return false;
  }
}
