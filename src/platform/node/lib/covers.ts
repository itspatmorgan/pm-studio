// Captured covers (src/platform/core/cover.ts): pictures of the pages index cards show, so an index costs what its
// pictures do instead of booting a page for every card. This says which pictures the studio wants; cover-pictures.ts
// takes and keeps them.
// - Each is named by a key, a fingerprint of what it's drawn from: its file and everything that imports (drawn-from.ts),
//   its system's theme, the app's styles, the page's address and size, and the recipe. Any change there makes a new key,
//   and the card draws the page live until a picture for it is taken. `pnpm studio covers --all` takes every picture again.
// - Shared links' pictures (src/platform/core/share.ts) are asked for and kept the same way.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COVER_RECIPE,
  EMBED_PICTURE_MOST,
  embedPictureId,
  type CoverRequest,
  type ModuleCoverRequest,
} from '../../core/cover.ts';
import { itemAddress, resourceId } from '../../core/resourceIdentity.ts';
import type { FileTypeSpec } from '../../core/fileTypes.ts';
import { folderArtifactOf, type PlacedFolderArtifact } from '../../core/modules/index.ts';
import { itemSection } from '../../core/roots.ts';
import { SHARE_HEIGHT, SHARE_RECIPE, SHARE_WIDTH, type ShareSource } from '../../core/share.ts';
import { PLATFORM_ID, SYSTEM_SPECS } from '../../modules/systems/node/systems.js';
import { FILE_TYPES, coverOf } from './file-types.js';
import { drawnFrom } from './drawn-from.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const STYLES = path.join(ROOT, 'src', 'platform', 'app', 'styles.css');
const APP = path.join(ROOT, 'src', 'platform', 'app');
/** A cover's key: the recipe, what it draws (`parts`), and what it's drawn from (drawn-from.ts). Paths are taken relative to
 * the studio, so the same files give the same key on every machine. */
export const coverKey = (parts: unknown[], inputs: string[], importsOf: string[] = []): string =>
  crypto
    .createHash('sha256')
    .update(JSON.stringify([COVER_RECIPE, ...parts]))
    .update(drawnFrom(inputs, importsOf).join('\n'))
    .digest('hex');

type PrototypeEntry = {
  id: string;
  contributorKey: string;
  studioId?: string;
  cover?: string;
  share?: ShareSource;
  system: string;
  screens: { width: number }[];
  artifacts: { path: string; studioId?: string; fileType: string }[];
  folders?: readonly PlacedFolderArtifact[];
  systemMissing?: unknown;
};

// The width a document is pictured at: its column with a margin, so its words are large enough to tell on a card.
const READING = 860;

// The images a document or a canvas shows by their path from it, such as "./images/wall.webp", that are in its prototype.
const IMAGE_PATH = /\.{1,2}\/[^"()<>\n]+?\.(?:png|jpe?g|webp|gif|avif|svg)(?=[")>\s])/gi;
const imagesIn = (text: string, source: string, dir: string) =>
  [...new Set(text.match(IMAGE_PATH))]
    .map(image => path.resolve(path.dirname(source), image))
    .filter(image => image.startsWith(dir + path.sep) && fs.existsSync(image))
    .sort();

/** The pictures of a prototype read from `dir`: one of each of its artifacts, for their cards on its Overview, its cover's
 * among them (ItemCover), each at its first screen's width, cropped to the card's shape.
 * - A view is drawn as the app embeds it. A file that is a page of its own (a document, a canvas) is pictured as that page,
 *   alone, and follows the file and the artifacts and images it names.
 * - A file that stands for a page of the studio itself (FileTypeSpec.cover as a function) follows no folder, so its card
 *   stays live. A plain file has only its type's icon.
 * - The files of a folder that is one artifact (ModuleSpec.folderArtifact) are pictured by its module, besides a cover. */
export function pictureRequests(entry: PrototypeEntry, dir: string, aspect = 16 / 10): CoverRequest[] {
  const sized = (width: number) => ({ width, height: Math.round(width / aspect) });
  const size = sized(entry.screens[0]?.width ?? 1440);
  return entry.artifacts.flatMap(({ path: file, studioId, fileType }) => {
    if (!studioId || (folderArtifactOf(entry.folders, file) && studioId !== entry.cover)) return [];
    const cover = coverOf(fileType);
    const source = path.join(dir, file);
    if (cover === 'preview')
      return (
        (!entry.systemMissing && itemCoverRequest(entry, { path: file, studioId }, { ...size, inputs: [source] })) || []
      );
    const spec = (FILE_TYPES as Record<string, FileTypeSpec>)[fileType];
    if (cover || !spec || spec.fallback) return [];
    const text = fs.readFileSync(source, 'utf8');
    // A canvas names an artifact by its permanent ID, and a document may name one by its file.
    const named = entry.artifacts.filter(
      a => a.studioId && a.studioId !== studioId && (text.includes(a.studioId) || text.includes(path.basename(a.path))),
    );
    const inputs = [source, ...named.map(a => path.join(dir, a.path)), ...imagesIn(text, source, dir)];
    const request = itemCoverRequest(
      entry,
      { path: file, studioId },
      { ...(spec.language === 'markdown' ? sized(READING) : size), inputs },
    );
    return request ? { ...request, page: `${request.href}?studio-frame=alone` } : [];
  });
}

/** The pictures of the views a prototype's other files show (FileTypeSpec.shows), such as a canvas's: each at the size of
 * the page it's laid out at, once however many files show it so. */
export function embedRequests(entry: PrototypeEntry, dir: string): CoverRequest[] {
  const wanted = new Map<string, CoverRequest>();
  for (const { path: file, fileType } of entry.artifacts) {
    const { shows } = (FILE_TYPES as Record<string, FileTypeSpec>)[fileType] ?? {};
    if (!shows) continue;
    for (const { reference, width, height, whole } of shows(fs.readFileSync(path.join(dir, file), 'utf8'))) {
      const view = entry.artifacts.find(a => a.studioId && reference.endsWith(`/artifacts/${a.studioId}`));
      if (!view?.studioId || coverOf(view.fileType) !== 'preview') continue;
      if (!(width > 0 && height > 0 && height <= EMBED_PICTURE_MOST)) continue;
      const id = embedPictureId(view.studioId, whole ? { width } : { width, height });
      if (wanted.has(id)) continue;
      const request = itemCoverRequest(
        entry,
        { path: view.path, studioId: view.studioId },
        { width, height, parts: [EMBED_RECIPE, ...(whole ? ['whole'] : [])], inputs: [path.join(dir, view.path)] },
      );
      const label = `${request?.label} (${width}${whole ? ', whole' : ` × ${height}`})`;
      if (request) wanted.set(id, { ...request, label, kind: 'embed', ...(whole && { whole }) });
    }
  }
  return [...wanted.values()];
}
// How an embed's pictures are kept. Changing it takes them all again.
const EMBED_RECIPE = 'embed/1 webp q82 1x + quarter';

/** The picture a link to an item shows when it's shared (src/platform/core/share.ts), when it's of a file: a view at its
 * item's first screen's width, or the page of the studio a file stands for (FileTypeSpec.cover), at the card's shape. An
 * image file or the studio's card needs no picture taken. */
export function shareRequest(entry: PrototypeEntry, dir: string): CoverRequest | undefined {
  const picked = entry.share && 'view' in entry.share ? entry.share.view : undefined;
  const file = picked && !entry.systemMissing ? entry.artifacts.find(a => a.studioId === picked) : undefined;
  if (!file?.studioId) return undefined;
  const artifact = { path: file.path, studioId: file.studioId };
  const drawn = (width: number) => ({ width, height: Math.round((width * SHARE_HEIGHT) / SHARE_WIDTH) });
  const cover = coverOf(file.fileType);
  if (typeof cover !== 'function')
    return asShare(entry, artifact, { ...drawn(entry.screens[0]?.width ?? 1440), inputs: [path.join(dir, file.path)] });
  const source = path.join(dir, file.path);
  const page = cover(fs.readFileSync(source, 'utf8'));
  if (!page) return undefined;
  // It follows the file and the app's own pages.
  const request = asShare(entry, artifact, { ...drawn(page.width), parts: [page.address], inputs: [source, APP] });
  return request && { ...request, page: page.address };
}

/** Finishes a module's request for a picture of a file in one of its section's items or a prototype (ModuleCoverRequest). */
export const moduleCoverRequest = (entry: PrototypeEntry, request: ModuleCoverRequest) =>
  itemCoverRequest(entry, request.artifact, request);

/** Finishes a module's request for the picture a link to one of its items shows (ModuleBuild.manifest `shares`). */
export const moduleShareRequest = (entry: PrototypeEntry, request: ModuleCoverRequest) =>
  asShare(entry, request.artifact, request);

function asShare(entry: PrototypeEntry, file: PicturedFile, drawing: Drawing): CoverRequest | undefined {
  const request = itemCoverRequest(entry, file, { ...drawing, parts: [SHARE_RECIPE, ...(drawing.parts ?? [])] });
  return request && { ...request, label: `${request.label} (share)`, kind: 'share' };
}

type PicturedFile = { path: string; studioId: string };
type Drawing = Pick<ModuleCoverRequest, 'width' | 'height' | 'still' | 'parts' | 'inputs' | 'importsOf' | 'search'>;

function itemCoverRequest(
  entry: PrototypeEntry,
  file: PicturedFile,
  { width, height, still, parts = [], inputs, importsOf, search }: Drawing,
): CoverRequest | undefined {
  if (!entry.studioId) return undefined;
  const target = {
    contributor: entry.contributorKey,
    prototype: entry.id,
    prototypeId: entry.studioId,
    artifact: file.path,
    artifactId: file.studioId,
  };
  const address = itemAddress(itemSection(entry.contributorKey), resourceId(entry.studioId), resourceId(file.studioId));
  const href = search ? `${address}?${search}` : address;
  const specs = SYSTEM_SPECS as Record<string, { dir: string; themeClass?: string; cssFitting?: string }>;
  const system = specs[entry.system] ?? specs[PLATFORM_ID as string]!;
  // Of its system, only the theme is on every page: the parts a page uses come with its imports.
  const theme = path.join(ROOT, system.dir, 'styles', 'theme.css');
  const look = [system.themeClass, system.cssFitting];
  const key = coverKey([target, href, width, height, look, ...parts], [...inputs, theme, STYLES], importsOf);
  return {
    key,
    label: `${entry.contributorKey}/${entry.id}/${file.path}`,
    target,
    href,
    width,
    height,
    ...(still && { still }),
  };
}
