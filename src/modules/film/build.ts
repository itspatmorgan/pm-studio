import fs from 'node:fs';
import path from 'node:path';
import type { MadeFile, ModuleBuild } from '#studio/module';
import { nameFrom } from '#studio/files';
import { currentOf, editAt, idIn, parseVideo } from './video.ts';

const VIDEOS = 'hosted-media/videos';
const FULL = 'hosted-media/sources/videos';
const FOOTAGE = 'hosted-media/sources/films';

const slashes = (at: string) => at.split(path.sep).join('/');

/** Every file in a hosted folder of the prototype's, by its path in the prototype, from the list that Git holds. */
function hostedIn(dir: string): string[] {
  const list = path.join(dir, 'hosted-media/media.json');
  if (!fs.existsSync(list)) return [];
  return Object.keys((JSON.parse(fs.readFileSync(list, 'utf8')) as { files: object }).files).map(name => `hosted-media/${name}`);
}

/** A prototype's files that were made from its videos: each one's full version, its web copy and still, and the footage it's cut from. */
function filesOf(root: string, prototype: string): MadeFile[] {
  const dir = path.join(root, prototype);
  const hosted = hostedIn(dir);
  const footage = new Map<string, MadeFile['from'][]>();
  const files: MadeFile[] = [];
  for (const at of fs.globSync('**/*.otio', { cwd: dir }).map(slashes).sort()) {
    const source = fs.readFileSync(path.join(dir, at), 'utf8');
    const video = parseVideo(source);
    if (!video) continue;
    const name = path.posix.basename(at, '.otio');
    const from = { path: at, name: nameFrom(name) };
    const opens = idIn(source);
    const current = currentOf(video)?.name;
    const made = { from, ...(opens && { opens }) };
    const seen = `Pages that show ${from.name} play this one. It can be made again from the full version.`;
    files.push(
      { file: `${VIDEOS}/${name}.mp4`, ...made, ...(current && { version: current }), name: 'Web copy', needed: seen },
      { file: `${VIDEOS}/${name}.jpg`, ...made, ...(current && { version: current }), name: 'Still', needed: `It shows before ${from.name} plays.` },
    );
    for (const { name: version } of video.versions)
      for (const dark of [false, true])
        files.push({
          file: `${FULL}/${name}-${version}${dark ? '-dark' : ''}.mp4`,
          ...made,
          version,
          name: dark ? 'Full version, dark' : 'Full version',
          ...(version === current ? {} : { earlier: true as const }),
          needed: 'It’s the one the others are made from, and it can’t be made again exactly.',
        });
    // Its footage is in a folder named for its script's: videos/_film/hero is hero, and early/_film/street is early-street.
    const script = /^(.*?)_film\/([\w-]+)/.exec(editAt(at, video.edit) ?? '');
    if (script) {
      const folder = [...script[1]!.split('/').filter((part, i) => part && !(i === 0 && part === 'videos')), script[2]].join('-');
      footage.set(folder, [...(footage.get(folder) ?? []), from]);
    }
  }
  for (const [folder, cut] of footage)
    for (const file of hosted.filter(each => each.startsWith(`${FOOTAGE}/${folder}/`)))
      files.push({
        file,
        // Several videos can be cut from the same footage, which is then a thing of its own.
        from: cut.length === 1 ? cut[0]! : { path: `${FOOTAGE}/${folder}`, name: `${nameFrom(folder)} footage` },
        name: `Footage, ${file.slice(`${FOOTAGE}/${folder}/`.length)}`,
        needed: `${cut.length === 1 ? `${cut[0]!.name} is` : `${cut.length} videos are`} cut from it. Without it, it’s filmed again.`,
      });
  const kept = new Set(hosted);
  return files.filter(({ file }) => kept.has(file)).map(({ file, ...rest }) => ({ file: `${prototype}/${file}`, ...rest }));
}

export default { madeFrom: ({ root, prototype }) => filesOf(root, prototype) } satisfies ModuleBuild;
