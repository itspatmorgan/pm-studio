// The files a folder shows as artifacts, and what's wrong with them: a prototype's, and a section of system content's.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Artifact } from '../../../app/data/types.ts';
import { artifactSlug, isHelper, type FileTypeSpec } from '../../../core/fileTypes.ts';
import { byOrder } from '../../../core/order.ts';
import { FILE_TYPES, fileTypeOf, isTextFile, systemContentTypeOf } from '../../lib/file-types.js';
import { frontmatter } from '../../lib/frontmatter.js';
import type { Out } from './recorded.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const TYPES = FILE_TYPES as Record<string, FileTypeSpec>;

type Reading = {
  typeOf: (name: string, file: string) => string | null;
  skip: (name: string) => boolean;
  order?: string[];
};
type CheckedPrototype = Parameters<NonNullable<FileTypeSpec['check']>>[0]['prototype'];

// A prototype's artifacts (see src/platform/context/file-types.md), in the order the file tree shows them: at each
// level, files first, then folders, each alphabetical, unless meta.json "order" says otherwise
// (src/platform/core/order.ts). Hidden files and helpers (names starting with an underscore) are skipped.
// `typeOf` says which type opens a file (or null for a plain file), and `skip` which folders are
// left out. Links are never followed: a symlink is neither a file nor a folder here.
/** Which files a prototype shows: each of a registered type, without its helpers. */
export const inPrototype: Reading = { typeOf: name => (isHelper(name) ? null : fileTypeOf(name)), skip: isHelper };
export function artifactsIn(dir: string, base: string, { typeOf, skip, order }: Reading): Artifact[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter(e => !e.name.startsWith('.'));
  const files = entries
    .filter(e => e.isFile())
    .flatMap(e => {
      const fileType = typeOf(e.name, path.join(dir, e.name));
      return fileType ? [{ name: e.name, path: base + e.name, dir: false as const, fileType }] : [];
    });
  const folders = entries
    .filter(e => e.isDirectory() && !skip(e.name))
    .map(e => ({ name: e.name, path: base + e.name, dir: true as const }));
  return byOrder<(typeof files)[number] | (typeof folders)[number]>([...files, ...folders], order).flatMap(e =>
    e.dir
      ? artifactsIn(path.join(dir, e.name), `${e.path}/`, { typeOf, skip, order })
      : [{ path: e.path, fileType: e.fileType }],
  );
}

// In the system content, a document opens as a document and every other text file opens as text (a
// script in a skill's folder). Binary and very large files are left out.
export const inSystemContent: Reading = {
  typeOf: (name, file) => {
    const id = systemContentTypeOf(name);
    return id && (!TYPES[id]!.fallback || isTextFile(file)) ? id : null;
  },
  skip: name => name === 'node_modules',
};

// Problems with a folder's artifacts: two sharing a URL, or a file its type rejects (a view needs a
// default export, and so on: <module folder>/type.ts). Printed; returns how many.
export function checkArtifacts(dir: string, artifacts: Artifact[], out: Out, prototype?: CheckedPrototype): number {
  let errors = 0;
  const seen = new Set<string>();
  for (const item of artifacts) {
    const file = path.relative(ROOT, path.join(dir, item.path));
    if (seen.has(artifactSlug(item.path))) {
      out.error(`[manifest] ${file}: another file here has the same name. Rename one; they'd share a URL.`);
      errors++;
    }
    seen.add(artifactSlug(item.path));
    const { check, fidelity } = TYPES[item.fileType]!;
    if (!check && !fidelity) continue;
    const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
    if (check) {
      for (const problem of check({ source, frontmatter: frontmatter(source), prototype })) {
        out.error(`[manifest] ${file}: ${problem}`);
        errors++;
      }
    }
    if (fidelity?.isLofi(source)) item.lofi = true;
  }
  return errors;
}
