// The cutting room's command. See ../README.md.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { moduleEnabled } from '#studio/server';
import { follow, megabytes, open, projectNamed, projects, promote, roomOf, sizeOf, slug, strays, tracked, where } from './room.ts';
import { view } from './view.ts';

const HELP = `pnpm cutting-room                              what's in it, and what's heavy in the studio
pnpm cutting-room <project> "<what>"           a dated folder for an experiment, and its path
  --from <path>    move a file or folder of the studio into it
  --date <day>     the day it was made (2026-01-31), when that isn't today
  --new            allow a project that isn't a prototype
pnpm cutting-room view <experiment>            a page to hear, watch and compare what it made
  --open           open it in the browser
pnpm cutting-room promote <file> --to <prototype>   put a chosen piece in its hosted media, and note where it went
  --as <name>      under another name
  --replace        in place of a different file with that name
pnpm cutting-room where <place>                a folder for a tool to write to, such as launch/films/hero`;
const root = fileURLToPath(new URL('../../../../', import.meta.url)).replace(/\/$/, '');

/** The experiments: each project's folders, by their path in the room. */
const experiments = (room: string) =>
  projects(root, room).flatMap(project => {
    const dir = path.join(room, project);
    if (!fs.existsSync(dir)) return [];
    const its = fs.readdirSync(dir, { withFileTypes: true }).filter(entry => entry.isDirectory() && !entry.name.startsWith('.'));
    return its.map(entry => `${project}/${entry.name}`).sort();
  });

function list(room: string) {
  console.log(`Cutting room: ${room}`);
  const all = experiments(room);
  if (!all.length) console.log('  Empty. Its first experiment makes it.');
  for (const each of all) console.log(`  ${each}  ${megabytes(sizeOf(path.join(room, each)))}`);
  const left = strays(root);
  if (left.length) console.log('\nHeavy in the studio, outside Git and hosted media:');
  for (const { where, bytes } of left) console.log(`  ${where}  ${megabytes(bytes)}`);
}

function start(room: string, said: string, title: string, options: { from?: string; date?: string; new?: boolean }) {
  const known = projects(root, room);
  const { name, near } = projectNamed(said, known);
  const project = options.new ? slug(said) : name;
  if (!project)
    throw new Error(
      `${near.length ? `"${said}" could be ${near.join(', ')}.` : `No project is named "${said}".`} Use a prototype's name, or add --new.\nProjects: ${known.join(', ')}`,
    );
  const from = options.from === undefined ? undefined : path.resolve(options.from);
  if (from) {
    if (!fs.existsSync(from)) throw new Error(`There is nothing at ${from}`);
    if (!from.startsWith(root + path.sep)) throw new Error('--from takes something inside the studio.');
    if (tracked(root, from)) throw new Error('Git holds files there, so they are part of the studio. Nothing was moved.');
  }
  console.log(open(room, project, title, options.date ?? today(), from));
  follow(root, room); // Marks a new project's folder.
  if (process.env.CI || process.env.CLAUDE_CODE_REMOTE || process.env.CODESPACES)
    console.log('This computer is temporary: promote what is worth keeping before you finish.');
}

function today() {
  const now = new Date();
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}

function look(room: string, said: string, show: boolean) {
  const all = experiments(room);
  const near = all.filter(each => each === said || each.includes(said));
  const its = near.includes(said) ? said : near.length === 1 ? near[0] : undefined;
  if (!its) throw new Error(`${near.length ? `"${said}" could be:` : `No experiment has "${said}" in its name. There are:`}\n${(near.length ? near : all).join('\n')}`);
  const page = view(path.join(room, its));
  console.log(page);
  if (show) spawnSync(process.platform === 'darwin' ? 'open' : 'xdg-open', [page], { stdio: 'ignore' });
}

function bring(room: string, piece: string, to: string, options: { as?: string; replace?: boolean }) {
  const { target, better } = promote(root, room, piece, to, today(), options);
  const file = path.relative(root, target);
  console.log(`Copied to ${file}`);
  if (better) console.log(`Browsers don't all play or draw this kind of file, and it's large for a page. If a page shows it, make a ${better} and promote that.`);
  if (!moduleEnabled('media')) return;
  const { status } = spawnSync('pnpm', ['--silent', 'media', 'push', file], { cwd: root, stdio: 'inherit' });
  if (status) throw new Error(`It's in the studio but not uploaded. Run pnpm media push ${file} before you commit.`);
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      from: { type: 'string' },
      date: { type: 'string' },
      new: { type: 'boolean' },
      open: { type: 'boolean' },
      to: { type: 'string' },
      as: { type: 'string' },
      replace: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  // Each use's own options, so one that does nothing there is refused rather than ignored.
  const only = (...names: string[]) => {
    const other = Object.keys(values).find(name => !names.includes(name));
    if (other) throw new Error(`--${other} isn't for this.\n\n${HELP}`);
  };
  const room = roomOf(root);
  const [first, second, ...more] = positionals;
  if (values.help) console.log(HELP);
  else {
    if (fs.existsSync(room)) follow(root, room);
    if (more.length) throw new Error(HELP);
    if (!first) {
      only();
      list(room);
    } else if (!second) throw new Error(HELP);
    else if (first === 'view') {
      only('open');
      look(room, second, Boolean(values.open));
    } else if (first === 'promote') {
      only('to', 'as', 'replace');
      if (!values.to) throw new Error('Say where it goes: --to <prototype>, or a hosted-media/ folder.');
      bring(room, second, values.to, values);
    } else if (first === 'where') {
      only();
      console.log(where(room, second));
      follow(root, room);
    } else {
      only('from', 'date', 'new');
      start(room, first, second, values);
    }
  }
} catch (error) {
  console.error(`cutting-room: ${(error as Error).message}`);
  process.exit(1);
}
