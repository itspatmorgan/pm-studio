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
import { COVER_RECIPE, type CoverRequest, type ModuleCoverRequest } from '../../core/cover.ts';
import { itemAddress, resourceId } from '../../core/resourceIdentity.ts';
import { itemSection } from '../../core/roots.ts';
import { SHARE_HEIGHT, SHARE_RECIPE, SHARE_WIDTH, type ShareSource } from '../../core/share.ts';
import { PLATFORM_ID, SYSTEM_SPECS } from '../../modules/systems/node/systems.js';
import { coverOf } from './file-types.js';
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
};

/** The picture a prototype's card wants, for one read from `dir`: its cover drawn at its first screen's width, cropped
 * to the card's shape (ItemCover). Only a view's: a file that stands for a page of the studio itself follows no folder, so
 * its card stays live. */
export function prototypeCoverRequest(entry: PrototypeEntry, dir: string, aspect = 16 / 10): CoverRequest | undefined {
  const file = entry.cover ? entry.artifacts.find(a => a.studioId === entry.cover) : undefined;
  if (!file?.studioId || coverOf(file.fileType) !== 'preview') return undefined;
  const width = entry.screens[0]?.width ?? 1440;
  const artifact = { path: file.path, studioId: file.studioId };
  return itemCoverRequest(entry, artifact, {
    width,
    height: Math.round(width / aspect),
    inputs: [path.join(dir, file.path)],
  });
}

/** The picture a link to an item shows when it's shared (src/platform/core/share.ts), when it's of a file: a view at its
 * item's first screen's width, or the page of the studio a file stands for (FileTypeSpec.cover), at the card's shape. An
 * image file or the studio's card needs no picture taken. */
export function shareRequest(entry: PrototypeEntry, dir: string): CoverRequest | undefined {
  const picked = entry.share && 'view' in entry.share ? entry.share.view : undefined;
  const file = picked ? entry.artifacts.find(a => a.studioId === picked) : undefined;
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
