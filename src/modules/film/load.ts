import { type ArtifactContext, readSource } from '#studio/data';
import { type FilmFile, parseFilm } from './film.ts';
import { filmFiles } from './loader';

/** The film as it was last finished, and its still. */
export type Finished = { src?: string; still?: string };
export type LoadedFilm = ArtifactContext & { film: FilmFile | null; finished: Finished };

// The file, and where its finished version is: from the dev server while editing, bundled on the deployed site. Undefined when it isn't there.
export async function loadFilm({ proto, item }: ArtifactContext): Promise<LoadedFilm | undefined> {
  const prototype = `prototypes/${proto.contributorKey}/${proto.id}`;
  if (import.meta.env.DEV) {
    const finished = `${import.meta.env.BASE_URL}${prototype}/hosted-media/films/${item.path.split('/').at(-1)!.replace(/\.otio$/, '')}`;
    const { content } = await readSource(proto, item.path);
    return { proto, item, film: parseFilm(content), finished: { src: `${finished}.mp4`, still: `${finished}.jpg` } };
  }
  const key = Object.keys(filmFiles).find(k => k.endsWith(`/${prototype}/${item.path}`));
  if (!key) return undefined;
  const { source, src, still } = await filmFiles[key]!();
  return { proto, item, film: parseFilm(source), finished: { src, still } };
}
