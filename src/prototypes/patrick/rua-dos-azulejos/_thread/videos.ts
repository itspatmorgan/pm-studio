// The videos a page plays, each the finished version of the video of that name.
export type FinishedVideo = {
  src: string;
  /** Its video's place in the prototype, for a link. */
  path: string;
  name: string;
};

// Finds a video by its name. `folder` is where the videos are in the prototype, and `files` every finished one's address by its file
// (a glob of hosted-media/videos/*.mp4).
export function videosIn(folder: string, files: Record<string, string>) {
  return (id: string): FinishedVideo | undefined => {
    const src = Object.entries(files).find(([at]) => at.endsWith(`/${id}.mp4`))?.[1];
    const name = id.replaceAll('-', ' ');
    return src ? { src, path: `${folder}/${id}`, name: name.charAt(0).toUpperCase() + name.slice(1) } : undefined;
  };
}
