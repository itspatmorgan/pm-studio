import { type ArtifactContext, readSource } from '#studio/data';
import { type VideoFile, parseVideo } from './video.ts';
import { videoFiles } from './loader';

/** The video as it was last finished, and its still. */
export type Finished = { src?: string; still?: string };
export type LoadedVideo = ArtifactContext & { video: VideoFile | null; finished: Finished };

// The file, and where its finished version is: from the dev server while editing, bundled on the deployed site. Undefined when it isn't there.
export async function loadVideo({ proto, item }: ArtifactContext): Promise<LoadedVideo | undefined> {
  const prototype = `prototypes/${proto.contributorKey}/${proto.id}`;
  if (import.meta.env.DEV) {
    const finished = `${import.meta.env.BASE_URL}${prototype}/hosted-media/videos/${item.path.split('/').at(-1)!.replace(/\.otio$/, '')}`;
    const { content } = await readSource(proto, item.path);
    return { proto, item, video: parseVideo(content), finished: { src: `${finished}.mp4`, still: `${finished}.jpg` } };
  }
  const key = Object.keys(videoFiles).find(k => k.endsWith(`/${prototype}/${item.path}`));
  if (!key) return undefined;
  const { source, src, still } = await videoFiles[key]!();
  return { proto, item, video: parseVideo(source), finished: { src, still } };
}
