// The full version of a finished video: the cut at its full size, which its web copy, its downloads and its exports are all made from.
// The one that's current goes in its prototype's hosted-media/sources/videos/, named for its version, such as hero-v03.mp4 and
// hero-v03-dark.mp4. Media uploads it, and nobody downloads it until it's asked for.
import fs from 'node:fs';
import path from 'node:path';
import { moduleEnabled } from '#studio/server';
import { hostedOf, listedIn, media, MOST, saidBy } from './cloud.ts';
import { readRounds } from './rounds.ts';
import { workOf } from './workspace.ts';

const FOLDER = 'sources/videos';
const fileOf = (round: string, dark: boolean) => `${round}${dark ? '-dark' : ''}.mp4`;
const sharedOf = (dir: string) => path.join(hostedOf(dir), FOLDER);

/** Where a round's full version is on the computer that made it, or downloaded it. */
function cutOf(dir: string, round: string, dark: boolean) {
  const cut = readRounds(dir)[round]?.cut;
  return cut && path.join(workOf(dir).renders, dark ? cut.replace(/\.mp4$/, '-dark.mp4') : cut);
}

/** The round and theme a file in the cloud is of. */
const roundIn = (file: string) => ({ round: file.replace(/(-dark)?\.mp4$/, ''), dark: file.endsWith('-dark.mp4') });

/** The other files that are the same video's, from the versions before this one. */
export function othersOf(files: string[], round: string) {
  const video = /^(.+)-v\d+$/.exec(round)?.[1];
  return files.filter(file => {
    const its = roundIn(file).round;
    return video && its !== round && its.startsWith(`${video}-`) && /^v\d+$/.test(its.slice(video.length + 1));
  });
}

/** Where a round's full version is: on this computer, or only in the cloud. */
export function whereFull(dir: string, round: string, dark = false): 'here' | 'cloud' | undefined {
  const cut = cutOf(dir, round, dark);
  if (!cut) return;
  if (fs.existsSync(cut)) return 'here';
  return listedIn(dir, FOLDER).includes(fileOf(round, dark)) ? 'cloud' : undefined;
}

/** Whether everyone can get a round's full version. */
export const inCloud = (dir: string, round: string, dark = false) => listedIn(dir, FOLDER).includes(fileOf(round, dark));

const coming = new Map<string, Promise<string>>();

/** A round's full version, downloaded first if only the cloud has it. Undefined when neither does. */
export async function fullOf(dir: string, round: string, dark = false): Promise<string | undefined> {
  const where = whereFull(dir, round, dark);
  if (!where) return;
  const cut = cutOf(dir, round, dark)!;
  if (where === 'here') return cut;
  if (!coming.has(cut))
    coming.set(
      cut,
      (async () => {
        const shared = path.join(sharedOf(dir), fileOf(round, dark));
        await media('pull', shared).catch(error => Promise.reject(new Error(`The full version of ${round} couldn’t be downloaded: ${saidBy(error)}`)));
        copy(shared, cut);
        return cut;
      })().finally(() => coming.delete(cut)),
    );
  return coming.get(cut)!;
}

/** Whole or not at all, and no more room where the disk can share it. */
function copy(from: string, to: string) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const part = path.join(path.dirname(to), `.${process.pid}-${path.basename(to)}`);
  fs.copyFileSync(from, part, fs.constants.COPYFILE_FICLONE);
  fs.renameSync(part, to);
}

/** Puts a round's full version in the cloud, where every computer can get it, in place of the version's before it. */
export async function shareFull(dir: string, round: string, dark = false) {
  const cut = cutOf(dir, round, dark);
  if (!moduleEnabled('media') || !cut || !fs.existsSync(cut)) return;
  const shared = path.join(sharedOf(dir), fileOf(round, dark));
  if (fs.statSync(cut).size > MOST) return console.warn(`The full version of ${round} stays on this computer: it’s over the 100 MB that Media takes.`);
  if (!fs.existsSync(shared) || !fs.readFileSync(shared).equals(fs.readFileSync(cut))) copy(cut, shared);
  try {
    // Now, not when a studio next runs: a cloud agent's computer may be gone by then.
    await media('push', shared);
  } catch (error) {
    return console.warn(`The full version of ${round} is only on this computer. Put it in the cloud with --web once it can be reached. ${saidBy(error)}`);
  }
  for (const file of othersOf([...new Set([...listedIn(dir, FOLDER), ...fs.readdirSync(sharedOf(dir))])], round)) {
    const older = roundIn(file);
    // It leaves the cloud only once this computer has it, since it may be the only one.
    try {
      if (await fullOf(dir, older.round, older.dark)) await media('drop', path.join(sharedOf(dir), file));
    } catch (error) {
      console.warn(`${older.round} stays in the cloud for now. ${(error as Error).message}`);
    }
  }
}
