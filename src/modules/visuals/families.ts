// The kinds of visual Visuals makes ("families"), each with its instructions: what it's for, how to compose it, and how
// to check it. A family also sets which formats a visual may take; every version of a visual names exactly one in its
// defineVisual ("family").
//
// They're one Markdown file each in families/ beside this file. To change a kind, edit its file; to add one, add a
// file. Each file is the family's fields in its frontmatter, then its instructions:
//
//   ---
//   label: Project card
//   short: Card                     (its word in a project's navigation, "Card · Missed threats")
//   formats: [board-card]           (from lib/formats.ts)
//   description: One sentence on what it's for.
//   ---
//   # Project card
//   …the instructions, which an agent reads before drawing one…
//
// A design system can override a kind's instructions for the projects that use it, with a document of its own context
// named for the kind: context/visuals/<kind>.md in the system's folder (shared.tsx, instructionsFor). The fields stay
// the module's. README.md is a note for people, not a family.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMATS, type FormatId } from './lib/formats.ts';
import type { Family } from './visuals.ts';

export type { Family };

const DIR = fileURLToPath(new URL('./families/', import.meta.url));
const MODULE_PATH = 'src/modules/visuals/families';
const ID = /^[a-z][a-z0-9-]*$/;
const NOTE = 'README.md';

type Parsed = { fields: Record<string, string | string[]>; text: string };

/** A family file's frontmatter (plain `key: value` lines, a list as `[a, b]`) and its instructions. */
export function parseFamilyFile(source: string): Parsed | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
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
      : value.replace(/^['"]|['"]$/g, '');
  }
  return { fields, text: match[2]!.trim() };
}

/** One family file read into a family, or the sentence that says what's wrong with it. */
function readFamily(id: string, source: string, file: string): Family | string {
  if (!ID.test(id)) return 'should be named in lowercase words and dashes, like project-card.md.';
  const parsed = parseFamilyFile(source);
  if (!parsed) return 'should start with its fields between --- lines (label, short, formats, description).';
  const { fields, text } = parsed;
  const field = (key: string) => (typeof fields[key] === 'string' && (fields[key] as string).trim()) || undefined;
  const [label, short, description] = [field('label'), field('short'), field('description')];
  const formats = Array.isArray(fields.formats) ? fields.formats : undefined;
  if (!label || !short || !description) return 'needs a label, a short word for the navigation, and a description.';
  if (!formats?.length || formats.some(f => !(f in FORMATS)))
    return `needs formats from lib/formats.ts (${Object.keys(FORMATS).join(', ')}).`;
  if (!text) return 'needs its instructions after the fields: what it’s for, how to compose it, and how to check it.';
  return { id, label, short, description, formats: formats as FormatId[], file, text };
}

/** Every kind of visual, in file order. `problems` names each file that can't be read, with the reason. */
export function loadFamilies(dir = DIR): { families: Family[]; problems: string[] } {
  const problems: string[] = [];
  const families: Family[] = [];
  const names = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md') && e.name !== NOTE)
    .map(e => e.name)
    .sort();
  for (const name of names) {
    const file = `${MODULE_PATH}/${name}`;
    const read = readFamily(name.replace(/\.md$/, ''), fs.readFileSync(path.join(dir, name), 'utf8'), file);
    if (typeof read === 'string') problems.push(`${file} ${read}`);
    else families.push(read);
  }
  return { families, problems };
}
