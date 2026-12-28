// A page's story (a case study's, a product page's) as a document, written from its storyboard canvas, so the two are always the same story.
//   node src/modules/story/node/story.ts [prototype…]     every prototype with a storyboard, or the ones named (<person>/<id>)
// The dev server runs it whenever a storyboard is saved (vite.ts). The storyboard is the one to edit: each frame is a slide, read in rows
// from the top left, with its title, its line, the version it shows, then its steps. One that's only words is part of the story too. A frame
// named for notes ("Review notes") and sticky notes stay on the canvas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROTOTYPES = path.join('src', 'prototypes');
/** The ID of every prototype with a storyboard, as <person>/<id>. */
const withStoryboard = (root: string) => fs.globSync('*/*/storyboard.excalidraw', { cwd: path.join(root, PROTOTYPES) }).map(file => path.dirname(file).split(path.sep).join('/'));
/** Whether a file is directly in a prototype's folder. */
export const inPrototype = (root: string, file: string) => /^[a-z0-9][\w-]*\/[a-z0-9][\w-]*$/.test(path.relative(path.join(root, PROTOTYPES), path.dirname(file)).split(path.sep).join('/'));

export const STORYBOARD = 'storyboard.excalidraw';
export const STORY = 'story.md';
const FROM = `Written from the [storyboard](./${STORYBOARD}). Change it there and this follows.`;

type Element = { id: string; type: string; name?: string | null; x: number; y: number; height: number; text?: string; originalText?: string; frameId?: string | null; containerId?: string | null; link?: string | null; isDeleted?: boolean };
type Picture = { name: string; path: string };

// Lines broken to fit the canvas are one line here; a word broken at its hyphen is one word.
const flow = (text: string) => text.trim().replace(/-\n/g, '-').replace(/\s*\n\s*/g, ' ');
const words = (e: Element) => e.originalText ?? e.text ?? '';
// A line that starts "2. " starts a step; one that doesn't carries on the step before it.
const steps = (text: string) => text.trim().split(/\n(?=\d+\. )/).map(flow).join('\n');

/** The document's title, which its page shows as the heading, and its words. `picture` finds the version an embed's address names. */
export function storyOf(elements: Element[], picture: (id: string) => Picture | undefined): { title: string; body: string } {
  const all = elements.filter(e => !e.isDeleted);
  const down = (a: Element, b: Element) => a.y - b.y || a.x - b.x;
  const slides: Element[][] = [];
  // Rows: a frame starts a new one when it's below the middle of the row's first.
  for (const frame of all.filter(e => e.type === 'frame').sort(down)) {
    const row = slides.at(-1);
    if (row && frame.y < row[0].y + row[0].height / 2) row.push(frame);
    else slides.push([frame]);
  }
  const title = all.filter(e => e.type === 'text' && !e.frameId && !e.containerId).sort(down)[0];
  const out = [FROM];
  for (const frame of slides.flatMap(row => row.sort((a, b) => a.x - b.x))) {
    if (/\bnotes$/i.test(frame.name?.trim() ?? '')) continue;
    const inside = all.filter(e => e.frameId === frame.id && !e.containerId).sort(down);
    const shown = inside.filter(e => e.type === 'embeddable');
    const [name, ...rest] = inside.filter(e => e.type === 'text' && words(e).trim());
    if (name) out.push(`## ${flow(words(name))}`);
    const above = rest.filter(e => shown.length > 0 && e.y < shown[0].y);
    out.push(...above.map(e => flow(words(e))));
    for (const e of shown) {
      const found = picture(e.link?.split('/').pop() ?? '');
      if (found) out.push(`![${found.name}](./${found.path})`);
    }
    out.push(...rest.filter(e => !above.includes(e)).map(e => steps(words(e))));
  }
  return { title: title ? flow(words(title)) : 'Story', body: `${out.join('\n\n')}\n` };
}

// Every version in the prototype, by its permanent ID.
function pictures(prototype: string) {
  const found = new Map<string, Picture>();
  for (const file of fs.readdirSync(prototype, { recursive: true }) as string[]) {
    if (!/[\\/]v\d+\.tsx$/.test(file)) continue;
    const id = /@studio-id (\w+)/.exec(fs.readFileSync(path.join(prototype, file), 'utf8'))?.[1];
    const name = path.basename(path.dirname(file)).replaceAll('-', ' ');
    if (id) found.set(id, { name: name[0].toUpperCase() + name.slice(1), path: file.split(path.sep).join('/') });
  }
  return found;
}

/** Writes a prototype's story from its storyboard, and says whether it changed. A story someone wrote themselves is left alone. */
export function writeStory(prototype: string): boolean {
  const file = path.join(prototype, STORY);
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '---\ntitle: Story\n---\n';
  const head = /^---\n[\s\S]*?\n---\n/.exec(before)?.[0] ?? '';
  if (before.slice(head.length).trim() && !before.includes(FROM)) return false;
  const { elements } = JSON.parse(fs.readFileSync(path.join(prototype, STORYBOARD), 'utf8')) as { elements: Element[] };
  const known = pictures(prototype);
  const { title, body } = storyOf(elements, id => known.get(id));
  // Its permanent ID, and anything else its frontmatter says, stays.
  const after = `${head.replace(/^title:.*$/m, () => `title: ${JSON.stringify(title)}`)}\n${body}`;
  if (after === before) return false;
  fs.writeFileSync(file, after);
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve('.');
  const named = process.argv.slice(2);
  for (const id of named.length ? named : withStoryboard(root)) {
    const prototype = path.join(root, PROTOTYPES, id);
    if (fs.existsSync(path.join(prototype, STORYBOARD))) console.log(`${id}: ${writeStory(prototype) ? 'story written' : 'no change'}`);
    else if (named.length) console.log(`${id}: no ${STORYBOARD}`);
  }
}
