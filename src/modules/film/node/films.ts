// The films a prototype is working on, for its Films page: what each says, how far it has got, and its post's words.
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { type By, FILMS_ROUTE, type FilmFolder, type FilmInWork, type PrototypeRef, type WordsAnswer } from '../films.ts';
import { summaryOf } from '../timeline.ts';
import { type Edit, editsIn } from './edits.ts';
import { readEdit } from './scripts.ts';
import { ROOT, workOf } from './workspace.ts';

const NAME = /^[a-z0-9][a-z0-9-]*$/;

/** A prototype's folder, if the names are ones a prototype can have and it's there. */
export function prototypeAt(root: string, { contributor, prototype }: PrototypeRef) {
  if (!NAME.test(contributor) || !NAME.test(prototype)) return undefined;
  const dir = path.join(root, 'src/prototypes', contributor, prototype);
  return fs.existsSync(path.join(dir, 'meta.json')) ? dir : undefined;
}

/** Every folder in a `_film/` of the prototype that has an edit, as its path in the prototype. */
export function filmPlaces(prototype: string, inside = ''): string[] {
  const folders = fs
    .readdirSync(path.join(prototype, inside), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== 'hosted-media')
    .map(entry => path.join(inside, entry.name));
  if (path.basename(inside) === '_film') return folders.filter(place => editsIn(path.join(prototype, place)).length);
  return folders.flatMap(place => filmPlaces(prototype, place)).sort();
}

/** `03-one-street` is One street. */
const labelOf = (name: string) => {
  const words = name.replace(/^\d+-/, '').replaceAll('-', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const wordsFile = (dir: string, edit: Edit) => path.join(dir, edit.cut ?? '', 'words.md');
const wordsOf = (dir: string, edit: Edit) => {
  const kept = wordsFile(dir, edit);
  return fs.existsSync(kept) ? fs.readFileSync(kept, 'utf8').trim() : (summaryOf(readEdit(edit.file)).about ?? '');
};

const heard = new Map<string, boolean>();
/** Whether a made film has sound, asked once of each making of it. */
function hasSound(film: string, made: number) {
  const key = `${film}:${made}`;
  let sound = heard.get(key);
  if (sound === undefined) {
    const asked = ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', film];
    sound = !!spawnSync('ffprobe', asked, { encoding: 'utf8' }).stdout?.trim();
    heard.set(key, sound);
  }
  return sound;
}

type Render = { file: string; made: number };

/** The newest thing made of an edit: a cut if it has one, or its storyboard. Dark versions and trials under other names aren't it. */
export function newestOf(renders: Render[], name: string) {
  const newest = (pattern: RegExp) => renders.filter(({ file }) => pattern.test(file)).sort((a, b) => b.made - a.made)[0];
  const video = newest(new RegExp(`^${name}(-rough)?(-v\\d+)?\\.mp4$`));
  if (video) return { video, board: [] };
  const last = newest(new RegExp(`^${name}-board(-v\\d+)?-\\d+\\.jpg$`));
  const round = last?.file.replace(/\d+\.jpg$/, '');
  const shot = ({ file }: Render) => Number(/(\d+)\.jpg$/.exec(file)?.[1]);
  const board = round ? renders.filter(({ file }) => file.startsWith(round) && /^\d+\.jpg$/.test(file.slice(round.length))) : [];
  return { video: undefined, board: board.sort((a, b) => shot(a) - shot(b)) };
}

function byOf(dir: string): By {
  const says = path.join(dir, 'posted-by.json');
  const by: By = fs.existsSync(says) ? JSON.parse(fs.readFileSync(says, 'utf8')) : { name: labelOf(path.basename(dir)) };
  const picture = by.picture && path.join(dir, path.basename(by.picture));
  if (!picture || !fs.existsSync(picture)) return { ...by, picture: undefined };
  const type = path.extname(picture).slice(1).replace('jpg', 'jpeg');
  return { ...by, picture: `data:image/${type};base64,${fs.readFileSync(picture).toString('base64')}` };
}

/** Everything a prototype's Films page shows. */
export function filmsOf(root: string, ref: PrototypeRef): FilmFolder[] {
  const prototype = prototypeAt(root, ref);
  if (!prototype) return [];
  return filmPlaces(prototype).map(place => {
    const dir = path.join(prototype, place);
    const edits = editsIn(dir);
    const { renders: folder } = workOf(dir);
    const renders = fs.existsSync(folder)
      ? fs.readdirSync(folder).map(file => ({ file, made: Math.round(fs.statSync(path.join(folder, file)).mtimeMs) }))
      : [];
    const address = ({ file, made }: Render) =>
      `${FILMS_ROUTE}/${ref.contributor}/${ref.prototype}/${place.split(path.sep).map(encodeURIComponent).join('/')}/${encodeURIComponent(file)}?${made}`;
    const isSet = edits.some(edit => edit.cut);
    const films = edits.map((edit): FilmInWork => {
      const { title, about = '', length, still } = summaryOf(readEdit(edit.file));
      const { video, board } = newestOf(renders, edit.name);
      const newest = video ?? board[0];
      return {
        name: edit.name,
        label: title ?? labelOf(isSet ? edit.name : edits.length > 1 ? `${path.basename(dir)}-${edit.name}` : path.basename(dir)),
        about,
        length,
        stage: video ? (video.file.includes('-rough') ? 'Rough cut' : 'Final cut') : board.length ? 'Storyboard' : 'Script',
        made: newest?.made,
        video: video && address(video),
        picture: video ? address({ ...video, file: `${video.file}.${still}.jpg` }) : board[0] && address(board[0]),
        sound: !!video && hasSound(path.join(folder, video.file), video.made),
        words: isSet ? wordsOf(dir, edit) : '',
      };
    });
    return { place, label: labelOf(path.basename(dir)), isSet, by: byOf(dir), films };
  });
}

const filmAt = (prototype: string, place: string, name: string) => {
  if (!filmPlaces(prototype).includes(place)) return undefined;
  const dir = path.join(prototype, place);
  const edit = editsIn(dir).find(edit => edit.cut && edit.name === name);
  return edit && { dir, edit };
};

/** Saves a post to its own file, unless the file has changed since it was read. Undefined when there's no such post. */
export function saveWords(prototype: string, { place, name, words, was }: { place: string; name: string; words: string; was: string }): WordsAnswer | undefined {
  const film = filmAt(prototype, place, name);
  if (!film) return undefined;
  const now = wordsOf(film.dir, film.edit);
  if (now !== was) return { saved: false, words: now };
  fs.writeFileSync(wordsFile(film.dir, film.edit), `${words.trim()}\n`);
  return { saved: true, words: words.trim() };
}

/** One moment of a film as a picture, kept so it's drawn once for each making of it. */
async function pictureOf(film: string, second: string) {
  const { mtimeMs } = fs.statSync(film);
  const folder = path.join(ROOT, 'node_modules/.cache/studio-film/pictures');
  const kept = path.join(folder, `${createHash('sha256').update(`${film}:${mtimeMs}:${second}`).digest('hex').slice(0, 24)}.jpg`);
  if (fs.existsSync(kept)) return kept;
  fs.mkdirSync(folder, { recursive: true });
  const drawing = `${kept}.${process.pid}-${Math.round(performance.now() * 1000)}.jpg`;
  await promisify(execFile)('ffmpeg', ['-v', 'error', '-ss', second, '-i', film, '-frames:v', '1', '-vf', 'scale=960:-2', '-q:v', '3', drawing]);
  fs.renameSync(drawing, kept);
  return kept;
}

/** A made film, a moment of one (`wide.mp4.4.5.jpg`) or a storyboard's picture, from the address a page was given. */
export async function renderAt(root: string, address: string) {
  const [contributor = '', prototype = '', ...rest] = address.split('/').filter(Boolean).map(decodeURIComponent);
  const [, file = '', moment] = /^([\w-]+\.(?:mp4|jpg))(?:\.(\d+(?:\.\d+)?)\.jpg)?$/.exec(rest.pop() ?? '') ?? [];
  const dir = prototypeAt(root, { contributor, prototype });
  if (!dir || !file || !filmPlaces(dir).includes(rest.join(path.sep))) return undefined;
  const found = path.join(workOf(path.join(dir, ...rest)).renders, file);
  if (!fs.existsSync(found)) return undefined;
  return moment === undefined ? found : pictureOf(found, moment);
}
