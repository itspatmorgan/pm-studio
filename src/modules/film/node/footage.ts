// A video's footage, between computers. What a rough or final cut was made from goes in its prototype's hosted-media/sources/, which Media uploads
// and nobody downloads until it's asked for, so the next computer to work on the video needn't film it again.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { moduleEnabled } from '#studio/server';
import type { Track } from '../lib/take.ts';
import { ROOT, videoOfFolder, workOf } from './workspace.ts';

const FILES = ['clean.mp4', 'sound.wav', 'track.json'];
/** The most Media takes in one file. */
const MOST = 100 * 1000 * 1000;

const hostedOf = (dir: string) => path.join(ROOT, 'src/prototypes', videoOfFolder(dir).prototype, 'hosted-media');
const sharedOf = (dir: string) => path.join(hostedOf(dir), 'sources/films', path.basename(videoOfFolder(dir).place));

/** Media by its command, since a module can't import another that can be removed. */
const media = (...args: string[]) => promisify(execFile)('pnpm', ['--silent', 'media', ...args], { cwd: ROOT });

/** Copies what's there of a take, its track last, since footage with a track is footage that's whole. Takes no more room where the disk can share it. */
function copyTake(from: string, to: string) {
  fs.rmSync(path.join(to, 'track.json'), { force: true });
  fs.mkdirSync(to, { recursive: true });
  for (const name of FILES) {
    if (fs.existsSync(path.join(from, name))) fs.copyFileSync(path.join(from, name), path.join(to, name), fs.constants.COPYFILE_FICLONE);
    else fs.rmSync(path.join(to, name), { force: true });
  }
}

/** The takes the cloud has of a video, from the list Media keeps in Git. */
function listed(dir: string) {
  const list = path.join(hostedOf(dir), 'media.json');
  if (!moduleEnabled('media') || !fs.existsSync(list)) return new Set<string>();
  const { files } = JSON.parse(fs.readFileSync(list, 'utf8')) as { files: Record<string, unknown> };
  const own = `${path.relative(hostedOf(dir), sharedOf(dir)).split(path.sep).join('/')}/`;
  return new Set(Object.keys(files).flatMap(name => (name.startsWith(own) && name.endsWith('/track.json') ? [name.slice(own.length, -'/track.json'.length)] : [])));
}

/** When the list of what the cloud has last changed here. */
export const listedAt = (dir: string) => fs.statSync(path.join(hostedOf(dir), 'media.json'), { throwIfNoEntry: false })?.mtimeMs;

/** Whether the cloud has any of these takes. */
export const canFetch = (dir: string, takes: string[]) => {
  const has = listed(dir);
  return takes.some(take => has.has(take));
};

const read = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file) : undefined);

/** Puts these takes where every computer can get them; the running studio uploads them. What no edit uses any more goes. */
export async function shareFootage(dir: string, takes: string[], used: Set<string>) {
  if (!moduleEnabled('media')) return;
  const { footage } = workOf(dir);
  const shared = sharedOf(dir);
  for (const take of takes) {
    const from = path.join(footage, take);
    // Its track changes whenever it's filmed.
    if (read(path.join(shared, take, 'track.json'))?.equals(fs.readFileSync(path.join(from, 'track.json')))) continue;
    const big = FILES.find(name => (fs.statSync(path.join(from, name), { throwIfNoEntry: false })?.size ?? 0) > MOST);
    if (big) console.log(`${take} stays on this computer: its ${big} is over the 100 MB that Media takes.`);
    else copyTake(from, path.join(shared, take));
  }
  const gone = [...listed(dir)].filter(take => !used.has(take));
  if (gone.length) await media('drop', ...gone.map(take => path.join(shared, take)));
}

/** Downloads the takes the cloud has that fit, and says which came. Filming them is always the way on, so not reaching it stops nothing. */
export async function fetchFootage(dir: string, takes: string[], fits: (take: string, track: Track) => boolean = () => true): Promise<string[]> {
  const has = listed(dir);
  const shared = sharedOf(dir);
  const at = (take: string) => path.join(shared, take);
  const there = takes.filter(take => has.has(take));
  if (!there.length) return [];
  try {
    // The track says what a take was filmed from, and is a few kilobytes.
    await media('pull', ...there.map(take => path.join(at(take), 'track.json')));
    const wanted = there.filter(take => fits(take, JSON.parse(fs.readFileSync(path.join(at(take), 'track.json'), 'utf8')) as Track));
    if (!wanted.length) return [];
    await media('pull', ...wanted.map(at));
    for (const take of wanted) copyTake(at(take), path.join(workOf(dir).footage, take));
    return wanted;
  } catch (error) {
    console.warn(`Footage in the cloud couldn’t be downloaded: ${((error as { stderr?: string }).stderr || (error as Error).message).trim()}`);
    return [];
  }
}

/** Deletes a video's footage from its prototype, and so from the cloud. */
export async function dropFootage(dir: string) {
  if (listed(dir).size || fs.existsSync(sharedOf(dir))) await media('drop', sharedOf(dir));
}
