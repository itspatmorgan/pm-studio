// The cutting room's command. See ../README.md.
//   pnpm cutting-room                              what's in it, and what's heavy in the studio
//   pnpm cutting-room <project> "<what>"           a dated folder for an experiment, and its path
//     --from <path>    move a file or folder of the studio into it
//     --date <day>     the day it was made, when that isn't today
//     --new            allow a project that isn't a prototype
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { megabytes, open, projectNamed, projects, roomOf, sizeOf, slug, strays, tracked } from './room.ts';

const USAGE = 'Usage: pnpm cutting-room [<project> "<what you\'re trying>" [--from <path>] [--date 2026-01-31] [--new]]';
const root = process.cwd();

function list(room: string) {
  console.log(`Cutting room: ${room}`);
  if (!fs.existsSync(room)) console.log('  Empty. Its first experiment makes it.');
  else
    for (const project of fs.readdirSync(room).sort()) {
      const dir = path.join(room, project);
      if (project.startsWith('.') || !fs.statSync(dir).isDirectory()) continue;
      console.log(`  ${project}`);
      for (const name of fs.readdirSync(dir).sort())
        if (!name.startsWith('.')) console.log(`    ${name}  ${megabytes(sizeOf(path.join(dir, name)))}`);
    }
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
  const from = options.from === undefined ? undefined : path.resolve(root, options.from);
  if (from) {
    if (!fs.existsSync(from)) throw new Error(`There is nothing at ${from}`);
    if (!from.startsWith(root + path.sep)) throw new Error('--from takes something inside the studio.');
    if (tracked(root, from)) throw new Error('Git holds files there, so they are part of the studio. Nothing was moved.');
  }
  const now = new Date();
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  console.log(open(room, project, title, options.date ?? today, from));
  if (process.env.CI || process.env.CLAUDE_CODE_REMOTE || process.env.CODESPACES)
    console.log('This computer is temporary: put what is worth keeping in hosted-media/ before you finish.');
}

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      from: { type: 'string' },
      date: { type: 'string' },
      new: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [said, title, ...more] = positionals;
  if (values.help) console.log(USAGE);
  else if (!said && !Object.keys(values).length) list(roomOf(root));
  else if (!said || !title || more.length) throw new Error(USAGE);
  else start(roomOf(root), said, title, values);
} catch (error) {
  console.error(`cutting-room: ${(error as Error).message}`);
  process.exit(1);
}
