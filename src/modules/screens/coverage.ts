// Which states the screens of a map show, and which declared scenes none of them opens.
//
//   node src/modules/screens/coverage.ts src/prototypes/<contributor>/<prototype>
//
// Scenes are found by reading the app's source for isScene('…') (src/platform/app/shell/scenes.ts). Pages are
// grouped by address with ids folded ("/prototypes/:id/artifacts/:id"), so a canvas and a view of the same kind
// count as the same page only when their addresses match after folding. Exits 1 when a scene has no screen.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseScreen, type Screen } from './screen.ts';

const SOURCE_ROOTS = ['src/platform', 'src/modules', 'src/systems'];
const SCENE = /isScene\(\s*['"]([a-z0-9-]+)['"]\s*\)/g;
const PHONE = 600;

function walk(dir: string, keep: (file: string) => boolean, out: string[] = []): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, keep, out);
    else if (keep(path)) out.push(path);
  }
  return out;
}

const folder = process.argv[2];
if (!folder) {
  console.error('Usage: node src/modules/screens/coverage.ts <prototype folder>');
  process.exit(2);
}

const scenes = new Map<string, string>();
for (const root of SOURCE_ROOTS)
  for (const file of walk(root, f => /\.(tsx?|jsx?)$/.test(f) && !f.endsWith('scenes.ts')))
    for (const [, id] of readFileSync(file, 'utf8').matchAll(SCENE)) scenes.set(id, file);

const screens: Array<Screen & { file: string }> = [];
for (const file of walk(folder, f => f.endsWith('.screen'))) {
  const screen = parseScreen(readFileSync(file, 'utf8'));
  if (screen) screens.push({ ...screen, file: relative(folder, file) });
  else console.warn(`Skipped ${file}: not a valid screen.`);
}

// Ids in this studio are 16 lowercase letters and digits.
const page = (address: string) => address.split(/[?#]/)[0].replace(/\/[a-z0-9]{16}(?=\/|$)/g, '/:id');
const pages = new Map<string, { states: Set<string>; dark: boolean; phone: boolean }>();
for (const s of screens) {
  const key = page(s.address);
  const entry = pages.get(key) ?? { states: new Set(), dark: false, phone: false };
  if (s.scene) entry.states.add(s.scene);
  if (s.address.includes('?')) entry.states.add(s.address.slice(s.address.indexOf('?')));
  entry.dark ||= s.theme === 'dark';
  entry.phone ||= s.width < PHONE;
  pages.set(key, entry);
}

console.log(`${screens.length} screens in ${folder}\n`);
console.log('Pages');
for (const [key, { states, dark, phone }] of [...pages].sort())
  console.log(
    `  ${key}\n    states: ${[...states].join(', ') || 'none'} · dark: ${dark ? 'yes' : 'no'} · phone: ${phone ? 'yes' : 'no'}`,
  );

const shown = new Set(screens.map(s => s.scene).filter(Boolean));
const missing = [...scenes].filter(([id]) => !shown.has(id));
console.log(`\nScenes: ${scenes.size} declared, ${scenes.size - missing.length} shown`);
for (const [id, file] of missing) console.log(`  not shown: ${id} (${file})`);
for (const s of screens)
  if (s.scene && !scenes.has(s.scene)) console.log(`  unknown: ${s.file} opens "${s.scene}", which nothing declares`);
process.exitCode = missing.length ? 1 : 0;
