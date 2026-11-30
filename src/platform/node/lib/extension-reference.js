// The extension-point reference in context/modules.md, written from the inventory (core/modules/extension-points.ts)
// between two markers, so the documentation can't drift from the code. `pnpm studio sync` writes it; `--check` fails
// when it is stale.
import fs from 'node:fs';
import path from 'node:path';
import { EXTENSION_POINTS } from '../../core/modules/extension-points.ts';

export const REFERENCE_FILE = 'src/platform/context/modules.md';
const START = '<!-- extension-points:start (written by pnpm studio sync from core/modules/extension-points.ts) -->';
const END = '<!-- extension-points:end -->';

const cell = text => text.replaceAll('|', '\\|');

export function renderExtensionReference(points = EXTENSION_POINTS) {
  const sections = Object.entries(points).map(([group, entries]) =>
    [
      `### ${group}`,
      '',
      '| Point | Runs in | Status | What it does |',
      '| --- | --- | --- | --- |',
      ...Object.entries(entries).map(
        ([name, point]) => `| \`${name}\` | ${point.runs} | ${point.status} | ${cell(point.summary)} |`,
      ),
    ].join('\n'),
  );
  return [START, '', ...sections.flatMap(section => [section, '']), END].join('\n');
}

// The file's text with the reference brought up to date, or an Error when the markers are missing.
export function withExtensionReference(text) {
  const start = text.indexOf(START);
  const end = text.indexOf(END);
  if (start < 0 || end < start)
    return new Error(`${REFERENCE_FILE} needs the extension-point markers: ${START} … ${END}`);
  return text.slice(0, start) + renderExtensionReference() + text.slice(end + END.length);
}

// Writes the reference, or with `check` throws when it is stale. Returns whether it changed.
export function syncExtensionReference(root, { check = false } = {}) {
  const file = path.join(root, REFERENCE_FILE);
  const text = fs.readFileSync(file, 'utf8');
  const next = withExtensionReference(text);
  if (next instanceof Error) throw next;
  if (next === text) return false;
  if (check) throw new Error(`The extension-point reference in ${REFERENCE_FILE} is stale. Run pnpm studio sync.`);
  fs.writeFileSync(file, next);
  return true;
}
