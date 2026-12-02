// The kinds of visual a studio makes, each with its recipe: what it's for, how to compose it, and how to check it. A
// family also sets which formats a visual may take; every version of a visual names exactly one in its defineVisual
// ("family").
//
// The module ships a set out of the box, one Markdown file each in families/ beside this file. A studio edits or adds
// to them in its own families/ folder at the top of the section (src/visuals/families/, section.owns, so its Admins
// change it): a file with a built-in family's name replaces that family, `off: true` turns it off, and any other name
// adds a family. Each file is the family's fields in its frontmatter, then its recipe:
//
//   ---
//   label: Project card
//   short: Card                     (its word in a project's navigation, "Card · Missed threats")
//   formats: [board-card]           (from lib/formats.ts)
//   description: One sentence on what it's for.
//   ---
//   # Project card
//   …the recipe, which an agent reads before drawing one…
//
// README.md in either folder is a note for people, not a family.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMATS, type FormatId } from './lib/formats.ts';
import type { Family, FamilySource } from './visuals.ts';

export type { Family, FamilySource };

/** The studio's own families, in its section (section.owns). */
export const STUDIO_FAMILIES = 'families';
/** The module's built-in families, beside this file. */
const BUILT_IN_DIR = fileURLToPath(new URL('./families/', import.meta.url));
const MODULE_PATH = 'src/modules/visuals/families';
const ID = /^[a-z][a-z0-9-]*$/;
const NOTE = 'README.md';

type Parsed = { fields: Record<string, string | string[] | boolean>; recipe: string };

/** A family file's frontmatter (plain `key: value` lines, a list as `[a, b]`, `true` and `false`) and its recipe. */
export function parseFamilyFile(text: string): Parsed | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return null;
  const fields: Parsed['fields'] = {};
  for (const line of match[1]!.split(/\r?\n/)) {
    const pair = /^([a-zA-Z]+):\s*(.*?)\s*$/.exec(line);
    if (!pair) continue;
    const value = pair[2]!;
    fields[pair[1]!] = /^\[.*\]$/.test(value)
      ? value
          .slice(1, -1)
          .split(',')
          .map(item => item.trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean)
      : value === 'true' || value === 'false'
        ? value === 'true'
        : value.replace(/^['"]|['"]$/g, '');
  }
  return { fields, recipe: match[2]!.trim() };
}

/** One family file read into a family, or the sentence that says what's wrong with it. */
function readFamily(id: string, text: string, file: string, source: FamilySource, base?: Family): Family | { off: true } | string {
  if (!ID.test(id)) return 'should be named in lowercase words and dashes, like project-card.md.';
  const parsed = parseFamilyFile(text);
  if (!parsed) return 'should start with its fields between --- lines (label, short, formats, description).';
  const { fields, recipe } = parsed;
  if (fields.off === true) return base ? { off: true } : 'turns off a family that isn’t built in.';
  const field = (key: string) => (typeof fields[key] === 'string' && (fields[key] as string).trim()) || undefined;
  const label = field('label') ?? base?.label;
  const short = field('short') ?? base?.short;
  const description = field('description') ?? base?.description;
  const formats = Array.isArray(fields.formats) ? (fields.formats as string[]) : base?.formats;
  if (!label || !short || !description) return 'needs a label, a short word for the navigation, and a description.';
  if (!formats?.length || formats.some(f => !(f in FORMATS)))
    return `needs formats from lib/formats.ts (${Object.keys(FORMATS).join(', ')}).`;
  return {
    id,
    label,
    short,
    description,
    formats: formats as FormatId[],
    source,
    recipe: recipe || !base ? file : base.recipe,
    text: recipe || base?.text || '',
    ...(base && { builtIn: base.builtIn ?? base.recipe }),
  };
}

function filesIn(dir: string) {
  return fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter(e => e.isFile() && e.name.endsWith('.md') && e.name !== NOTE)
        .map(e => e.name)
        .sort()
    : [];
}

/** The families a studio has: the module's, as the studio's own files in src/visuals/families/ edit, turn off and add
 * to them, in that order (built-ins first). `problems` names each file that can't be read, with the reason. */
export function loadFamilies(root: string, builtInDir = BUILT_IN_DIR): { families: Family[]; problems: string[] } {
  const problems: string[] = [];
  const families = new Map<string, Family>();
  for (const name of filesIn(builtInDir)) {
    const id = name.replace(/\.md$/, '');
    const read = readFamily(id, fs.readFileSync(path.join(builtInDir, name), 'utf8'), `${MODULE_PATH}/${name}`, 'built-in');
    if (typeof read === 'string') problems.push(`${MODULE_PATH}/${name} ${read}`);
    else if (!('off' in read)) families.set(id, read);
  }
  const studioDir = path.join(root, 'src', 'visuals', STUDIO_FAMILIES);
  for (const name of filesIn(studioDir)) {
    const id = name.replace(/\.md$/, '');
    const file = `src/visuals/${STUDIO_FAMILIES}/${name}`;
    const base = families.get(id);
    const read = readFamily(id, fs.readFileSync(path.join(studioDir, name), 'utf8'), file, base ? 'edited' : 'added', base);
    if (typeof read === 'string') problems.push(`${file} ${read}`);
    else if ('off' in read) families.delete(id);
    else families.set(id, read);
  }
  return { families: [...families.values()], problems };
}

/** The built-in family's file, to copy into the studio's folder when an Admin edits it. */
export function builtInFamily(id: string, builtInDir = BUILT_IN_DIR) {
  const file = path.join(builtInDir, `${id}.md`);
  return ID.test(id) && fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}
