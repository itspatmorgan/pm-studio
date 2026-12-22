// Captured covers (src/platform/core/cover.ts): pictures of the pages index cards show, so an index costs what its
// pictures do instead of booting a page for every card. This says which pictures the studio wants; cover-pictures.ts
// takes and keeps them.
// - Each is named by a key, a fingerprint of what it's drawn from: the item's folder, its system, the app's styles, the
//   page's address and size, and the recipe. Any change there makes a new key, and the card draws the page live until a
//   picture for it is taken. Something drawn from files outside those (a view importing another prototype's code) can
//   keep an old picture; `pnpm studio covers --all` takes every picture again.
// - Shared links' pictures (src/platform/core/share.ts) are asked for and kept the same way.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COVER_RECIPE, type CoverRequest, type ModuleCoverRequest } from '../../core/cover.ts';
import type { ModuleBuild } from '../../core/modules/index.ts';
import { itemAddress, resourceId } from '../../core/resourceIdentity.ts';
import { itemSection } from '../../core/roots.ts';
import { SHARE_HEIGHT, SHARE_RECIPE, SHARE_WIDTH, type ShareSource } from '../../core/share.ts';
import { PLATFORM_ID, SYSTEM_SPECS } from '../../modules/systems/node/systems.js';
import { coverOf } from './file-types.js';
import { moduleBuilds } from './module-builds.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const STYLES = path.join(ROOT, 'src', 'platform', 'app', 'styles.css');
const APP = path.join(ROOT, 'src', 'platform', 'app');
const SKIP = new Set(['node_modules', '.git', '.DS_Store']);

// File hashes by path, reused while a file's size and modification time stay the same, so working out every key again
// (as the dev server does after each change) reads only what changed.
const hashes = new Map<string, { size: number; mtime: number; hash: string }>();
function fileHash(file: string) {
  const stat = fs.statSync(file);
  const known = hashes.get(file);
  if (known && known.size === stat.size && known.mtime === stat.mtimeMs) return known.hash;
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  hashes.set(file, { size: stat.size, mtime: stat.mtimeMs, hash });
  return hash;
}

// Folders whose files a module keeps somewhere besides Git (ModuleBuild.keeps), and the file in each that says what they
// are: it stands for them, since a clone may not have them all yet.
const keptFolders = () =>
  new Map(
    (moduleBuilds() as [string, ModuleBuild][]).flatMap(([, { keeps }]) =>
      keeps ? [[keeps.folder, keeps.manifest] as const] : [],
    ),
  );

function treeLines(dir: string, base: string, lines: string[], keptIn: ReadonlyMap<string, string>) {
  if (!fs.existsSync(dir)) return lines;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const manifestName = keptIn.get(entry.name);
      if (manifestName) {
        const manifest = path.join(full, manifestName);
        if (fs.existsSync(manifest)) lines.push(`${path.relative(base, manifest)}\0${fileHash(manifest)}`);
      } else treeLines(full, base, lines, keptIn);
    } else if (entry.isFile()) lines.push(`${path.relative(base, full)}\0${fileHash(full)}`);
  }
  return lines;
}

/** A cover's key: the recipe, what it draws (`parts`), and the contents of the files and folders it's drawn from. Paths
 * are taken relative to the studio, so the same files give the same key on every machine. */
export function coverKey(parts: unknown[], inputs: string[]): string {
  const hash = crypto.createHash('sha256').update(JSON.stringify([COVER_RECIPE, ...parts]));
  const keptIn = keptFolders();
  for (const input of inputs) {
    const rel = path.relative(ROOT, input).split(path.sep).join('/');
    hash.update(`\n#${rel}\n`);
    if (!fs.existsSync(input)) continue;
    if (fs.statSync(input).isDirectory()) hash.update(treeLines(input, ROOT, [], keptIn).join('\n'));
    else hash.update(fileHash(input));
  }
  return hash.digest('hex');
}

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
  return itemCoverRequest(entry, artifact, { width, height: Math.round(width / aspect), inputs: [dir] });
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
    return asShare(entry, artifact, { ...drawn(entry.screens[0]?.width ?? 1440), inputs: [dir] });
  const source = path.join(dir, file.path);
  const page = cover(fs.readFileSync(source, 'utf8'));
  if (!page) return undefined;
  // It follows the file and the app's own pages.
  const request = asShare(entry, artifact, { ...drawn(page.width), parts: [page.address], inputs: [source, APP] });
  return request && { ...request, page: page.address };
}

/** Finishes a module's request for a picture of one of its section items' files (ModuleCoverRequest). */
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
type Drawing = Pick<ModuleCoverRequest, 'width' | 'height' | 'still' | 'parts' | 'inputs' | 'search'>;

function itemCoverRequest(
  entry: PrototypeEntry,
  file: PicturedFile,
  { width, height, still, parts = [], inputs, search }: Drawing,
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
  const specs = SYSTEM_SPECS as Record<string, { dir: string }>;
  const system = specs[entry.system] ?? specs[PLATFORM_ID as string]!;
  const key = coverKey([target, href, width, height, ...parts], [...inputs, path.join(ROOT, system.dir), STYLES]);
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
