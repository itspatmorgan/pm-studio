// The kinds of visual Visuals makes ("families"). Each kind is a skill in this module's skills/ folder, in the Agent
// Skills format, so an agent finds it by its description and follows it to make one. What makes a skill a kind is its
// metadata, which the app reads too:
//
//   ---
//   name: project-card              (the kind's id, and its folder's name)
//   description: What it's for, in a sentence, then when to use it.
//   metadata:
//     label: Project card
//     short: Card                   (its word in a project's navigation, "Card · Missed threats")
//     formats: board-card           (from lib/formats.ts, separated by commas)
//   ---
//   # Project card
//   …how to make one: compose it, check it…
//
// To change a kind, edit its skill; to add one, add a skill with this metadata. A design system overrides a kind for
// the projects that use it with a skill of its own of the same name (shared.tsx, instructionsFor). Every version of a
// visual names exactly one kind in its defineVisual ("family"). Other skills here (use-visuals) aren't kinds.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMATS, type FormatId } from './lib/formats.ts';
import type { Family } from './visuals.ts';

export type { Family };

const DIR = fileURLToPath(new URL('./skills/', import.meta.url));
const MODULE_PATH = 'src/modules/visuals/skills';
const ID = /^[a-z][a-z0-9-]*$/;
const unquote = (value: string) => value.trim().replace(/^['"]|['"]$/g, '');

type Parsed = { fields: Record<string, string>; metadata: Record<string, string>; text: string };

/** A skill's frontmatter (`key: value` lines, and the indented lines of its `metadata` map) and its body. */
export function parseSkill(source: string): Parsed | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) return null;
  const fields: Parsed['fields'] = {};
  const metadata: Parsed['metadata'] = {};
  let inMetadata = false;
  for (const line of match[1]!.split(/\r?\n/)) {
    const nested = /^\s+([a-zA-Z]+):\s*(.*)$/.exec(line);
    const top = /^([a-zA-Z-]+):\s*(.*)$/.exec(line);
    if (inMetadata && nested) metadata[nested[1]!] = unquote(nested[2]!);
    else if (top) {
      inMetadata = top[1] === 'metadata' && !top[2]!.trim();
      if (!inMetadata) fields[top[1]!] = unquote(top[2]!);
    }
  }
  return { fields, metadata, text: match[2]!.trim() };
}

/** One skill read as a kind; null when it isn't one (it has no formats), or the sentence that says what's wrong. */
function readFamily(id: string, source: string, file: string): Family | string | null {
  const parsed = parseSkill(source);
  if (!parsed || parsed.metadata.formats === undefined) return null;
  const { fields, metadata, text } = parsed;
  if (!ID.test(id)) return 'should be named in lowercase words and dashes, like project-card.';
  const formats = metadata.formats.split(',').map(f => f.trim()).filter(Boolean);
  const [label, short, description] = [metadata.label, metadata.short, fields.description];
  if (!label || !short || !description)
    return 'needs a description, and a label and a short word for the navigation in its metadata.';
  if (!formats.length || formats.some(f => !(f in FORMATS)))
    return `needs formats from lib/formats.ts (${Object.keys(FORMATS).join(', ')}).`;
  if (!text) return 'needs its instructions after the frontmatter: how to compose one, and how to check it.';
  return { id, label, short, description, formats: formats as FormatId[], file, text };
}

/** Every kind of visual, in folder order. `problems` names each kind's skill that can't be read, with the reason. */
export function loadFamilies(dir = DIR): { families: Family[]; problems: string[] } {
  const problems: string[] = [];
  const families: Family[] = [];
  const folders = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'SKILL.md')))
    .map(e => e.name)
    .sort();
  for (const folder of folders) {
    const file = `${MODULE_PATH}/${folder}/SKILL.md`;
    const read = readFamily(folder, fs.readFileSync(path.join(dir, folder, 'SKILL.md'), 'utf8'), file);
    if (typeof read === 'string') problems.push(`${file} ${read}`);
    else if (read) families.push(read);
  }
  return { families, problems };
}
