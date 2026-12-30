// The films a page plays, each the finished version of the film of that name.
export type FinishedFilm = {
  src: string;
  /** Its film's place in the prototype, for a link. */
  path: string;
  name: string;
};

// Finds a film by its name. `folder` is where the films are in the prototype, and `files` every finished one's address by its file
// (a glob of hosted-media/films/*.mp4).
export function filmsIn(folder: string, files: Record<string, string>) {
  return (id: string): FinishedFilm | undefined => {
    const src = Object.entries(files).find(([at]) => at.endsWith(`/${id}.mp4`))?.[1];
    const name = id.replaceAll('-', ' ');
    return src ? { src, path: `${folder}/${id}`, name: name.charAt(0).toUpperCase() + name.slice(1) } : undefined;
  };
}
