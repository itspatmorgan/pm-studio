// What Videos adds to a version's Export (ModuleExports): a final cut as a video, or a still of it, at full size or for the
// web, in light and dark. It's made from the full-size cut in the cutting room that was approved, never filmed again to export it.
// Dark is the same script in the other theme, filmed the first time it's asked for.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { ExportChoice, ExportedFile, ModuleExports } from '#studio/module';
import { currentOf, parseVideo } from './video.ts';
import { editsIn } from './node/edits.ts';
import { readRounds, scriptHash, type Round } from './node/rounds.ts';
import { SHAPES, sizesOf, toWeb } from './node/sizes.ts';
import { workOf } from './node/workspace.ts';

type Made = { dir: string; name: string; round: Round };

/** The round that's exported: a video's current version, or the one a visual's version imports from hosted-media/videos/. */
function roundOf({ root, file, source }: ExportedFile): Made | null {
  if (file.endsWith('.otio')) {
    const video = parseVideo(source);
    if (!video) return null;
    const name = path.basename(file, '.otio');
    const dir = path.join(root, path.dirname(file), /^.*?_film\/[\w-]+/.exec(video.edit)![0]);
    const round = readRounds(dir)[`${name}-${currentOf(video)?.name}`];
    return round?.cut ? { dir, name, round } : null;
  }
  const name = /hosted-media\/videos\/([\w-]+)\.mp4['"?]/.exec(source)?.[1];
  if (!name) return null;
  // Beside the visual's own folder: videos/hero's script is videos/_film/hero, or in a set there, such as videos/_film/thread.
  const scripts = path.join(path.dirname(path.dirname(path.join(root, file))), '_film');
  if (!fs.existsSync(scripts)) return null;
  for (const folder of fs.readdirSync(scripts, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const dir = path.join(scripts, folder.name);
    const round = readRounds(dir)[name];
    if (round) return round.stage === 'final cut' && round.cut ? { dir, name, round } : null;
  }
  return null;
}

const cutOf = ({ dir, round }: Made, theme: ExportChoice['theme']) =>
  path.join(workOf(dir).renders, theme === 'dark' ? round.cut!.replace(/\.mp4$/, '-dark.mp4') : round.cut!);

/** Its edit's folder in the video's. */
const atOf = ({ dir, round }: Made) => (round.of ? (editsIn(dir).find(edit => edit.name === round.of)?.at ?? round.shape) : round.shape);

/** Runs a program without holding up the studio, which has the pages being filmed to serve. */
const run = (command: string, args: string[], cwd?: string) =>
  new Promise<Buffer>((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    const out: Buffer[] = [];
    let said = '';
    child.stdout.on('data', data => out.push(data));
    child.stderr.on('data', data => (said = `${said}${data}`.slice(-2000)));
    child.on('error', () => reject(new Error(`${path.basename(command)} didn't start. Is it installed?`)));
    child.on('close', code => (code ? reject(new Error(said.trim().split('\n').at(-1) || `${path.basename(command)} stopped with ${code}.`)) : resolve(Buffer.concat(out))));
  });

export default {
  offers(file) {
    const made = roundOf(file);
    if (!made) return null;
    return {
      types: ['mp4', 'jpeg', 'webp'],
      sizes: sizesOf(SHAPES[made.round.shape]),
      drawing: made.round.script,
    };
  },
  ready(file, { theme }) {
    const made = roundOf(file);
    if (!made) return { ready: false, why: 'This version isn’t a final cut.' };
    if (fs.existsSync(cutOf(made, theme))) return { ready: true };
    // Filming a script that has moved on would make another video than the one that was approved.
    if (scriptHash(made.dir, atOf(made)) !== made.round.script)
      return { ready: false, why: `${theme === 'dark' ? 'The dark version hasn’t been filmed' : 'The full-size cut isn’t on this computer'}, and the script has changed since this version. Make a new final cut first.` };
    return theme === 'dark'
      ? { ready: false, why: 'The dark version hasn’t been filmed yet. It takes about five minutes, and you can watch it before you export.', prepare: 'Film it in dark' }
      : { ready: false, why: 'The full-size cut isn’t on this computer. Filming it again takes about five minutes, and it may differ slightly.', prepare: 'Film it again' };
  },
  async prepare(file, { theme }, { base }) {
    const made = roundOf(file)!;
    const cli = path.join(import.meta.dirname, 'node', 'cli.ts');
    const as = path.basename(made.round.cut!, '.mp4').slice((made.round.of ?? made.round.shape).length + 1);
    await run(process.execPath, [cli, made.dir, '--final', '--shape', made.round.shape, ...(made.round.of ? ['--cut', atOf(made).split(path.sep)[0]!] : []), '--url', base, ...(as ? ['--as', as] : []), ...(theme === 'dark' ? ['--dark'] : [])], file.root);
  },
  async make(file, { type, width, height, theme, still }) {
    const made = roundOf(file)!;
    const cut = cutOf(made, theme);
    if (type !== 'mp4') return run('ffmpeg', ['-v', 'error', '-ss', String(still), '-i', cut, '-frames:v', '1', '-vf', `scale=${width}:${height}:flags=lanczos`, '-c:v', 'png', '-f', 'image2pipe', '-']);
    const full = SHAPES[made.round.shape];
    if (width === full.width) return fs.promises.readFile(cut);
    // An mp4 that starts before it has all arrived is written twice over, so it needs a file, not a pipe: its own, since one can
    // be watched while another downloads.
    const to = path.join(path.dirname(cut), `.${path.basename(cut, '.mp4')}-${width}-${randomUUID()}.mp4`);
    try {
      await run('ffmpeg', ['-v', 'error', '-y', '-i', cut, ...toWeb({ width, height }), to]);
      return await fs.promises.readFile(to);
    } finally {
      fs.rmSync(to, { force: true });
    }
  },
} satisfies ModuleExports;
