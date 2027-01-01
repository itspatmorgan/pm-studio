// The pictures each prototype wants (covers.ts): its artifacts', its cover's among them, the embeds its files show, and the
// one a link to it shows. Their keys follow everything a page is drawn from, so they're most of the work of a manifest, and
// a prototype's are kept between builds.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Prototype } from '../../../app/data/types.ts';
import type { CoverRequest, ModuleCoverRequest } from '../../../core/cover.ts';
import { folderArtifactOf } from '../../../core/modules/index.ts';
import { rootOf } from '../../../core/roots.ts';
import {
  embedRequests,
  moduleCoverRequest,
  moduleShareRequest,
  pictureRequests,
  shareRequest,
} from '../../lib/covers.ts';
import { once } from '../../lib/drawn-from.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');

/** What a module asks for (ModuleBuild.manifest `covers`, `shares`), by its ID. */
export type Asked = { id: string; covers: ModuleCoverRequest[]; shares: ModuleCoverRequest[] };
type Entry = Prototype & { system: string };

// Each prototype's, by its folder, with what they were worked out from besides its files: its entry, and what modules asked.
const kept = new Map<string, { from: string; requests: CoverRequest[] }>();

/** Every prototype's pictures. `unchanged` says nothing a prototype's pages are drawn from has changed since the last build,
 * so its pictures are the ones they were. */
export function allPictureRequests(
  entries: Entry[],
  asked: Asked[],
  unchanged: (entry: Entry) => boolean,
): CoverRequest[] {
  return once(() =>
    entries.flatMap(entry => {
      const folder = rootOf(entry.contributorKey, entry.id);
      const ofEntry = asked.map(({ id, covers, shares }) => ({
        id,
        covers: covers.filter(wanted => wanted.prototype === entry.studioId),
        shares: shares.filter(wanted => wanted.prototype === entry.studioId),
      }));
      const from = JSON.stringify([entry, ofEntry]);
      const had = kept.get(folder);
      if (had?.from === from && unchanged(entry)) return had.requests;
      const requests = requestsOf(entry, path.join(ROOT, 'src', folder), ofEntry);
      kept.set(folder, { from, requests });
      return requests;
    }),
  );
}

// The platform's, with the ones modules ask for in their place: a file has one picture for its card, and a prototype one for
// its link.
function requestsOf(entry: Entry, dir: string, asked: Asked[]): CoverRequest[] {
  const all = [
    ...pictureRequests(entry, dir),
    ...embedRequests(entry, dir),
    ...[shareRequest(entry, dir) ?? []].flat(),
  ];
  const replace = (request: CoverRequest | undefined, same: (r: CoverRequest) => boolean) => {
    if (!request) return;
    const at = all.findIndex(same);
    if (at < 0) all.push(request);
    else all[at] = request;
  };
  // A link shows one of a module's artifacts only where meta.json leaves "share" to the studio.
  const { share } = entry;
  const lead = share && 'view' in share && share.auto && entry.artifacts.find(a => a.studioId === share.view);
  const sharedBy = lead ? folderArtifactOf(entry.folders, lead.path)?.module : undefined;
  for (const { id, covers, shares } of asked) {
    for (const wanted of covers)
      replace(moduleCoverRequest(entry, wanted), r => !r.kind && r.target.artifactId === wanted.artifact.studioId);
    if (sharedBy === id)
      for (const wanted of shares) replace(moduleShareRequest(entry, wanted), r => r.kind === 'share');
  }
  return all;
}
