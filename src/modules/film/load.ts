import { type ArtifactContext, readSource } from '#studio/data';
import { type FilmFile, parseFilm } from './film.ts';
import { filmFiles } from './loader';

export type LoadedFilm = ArtifactContext & { film: FilmFile | null };

// The file's text: from the dev server while editing, bundled on the deployed site. Undefined when it isn't there.
export async function loadFilm({ proto, item }: ArtifactContext): Promise<LoadedFilm | undefined> {
  let source: string | undefined;
  if (import.meta.env.DEV) source = (await readSource(proto, item.path)).content;
  else {
    const tail = `/${proto.contributorKey}/${proto.id}/${item.path}`;
    const key = Object.keys(filmFiles).find(k => k.endsWith(tail));
    source = key ? await filmFiles[key]!() : undefined;
  }
  return source === undefined ? undefined : { proto, item, film: parseFilm(source) };
}
