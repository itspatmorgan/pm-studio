// Which version of each film a page plays: the one Visuals shows for it, so picking or rejecting a version changes the page too.
export type FilmVersion = {
  src: string;
  /** Its view's place in the prototype, for a link. */
  path: string;
  name: string;
};

// Finds a film by its visual's name: its pick, or else its newest that isn't rejected. `folder` is where the visuals are in the prototype,
// `versions` every version's `visual` by its file (a glob of ./*/v*.tsx, `import: 'visual'`), and `files` every film's address by its own.
export function filmsIn(folder: string, versions: Record<string, { status?: string }>, files: Record<string, string>) {
  const films = new Map<string, (FilmVersion & { number: number; status?: string })[]>();
  for (const [file, { status }] of Object.entries(versions)) {
    const [, id, version] = /([\w-]+)\/v(\d+)\.tsx$/.exec(file) ?? [];
    // A storyboard has no film to play.
    const src = Object.entries(files).find(([at]) => at.endsWith(`/${id}-v${version}.mp4`))?.[1];
    if (!src || !id) continue;
    const name = id.replaceAll('-', ' ');
    films.set(id, [...(films.get(id) ?? []), { src, path: `${folder}/${id}/v${version}`, name: name.charAt(0).toUpperCase() + name.slice(1), number: Number(version), status }]);
  }
  for (const its of films.values()) its.sort((a, b) => b.number - a.number);
  return (id: string): FilmVersion | undefined => {
    const its = films.get(id) ?? [];
    return its.find(v => v.status === 'selected') ?? its.find(v => v.status !== 'rejected') ?? its[0];
  };
}
