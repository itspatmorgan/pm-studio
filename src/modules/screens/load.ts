import { readSource, type ArtifactContext } from '#studio/data';
import { parseScreen, type Screen } from './screen.ts';
import { screenFiles } from './loader';

export type LoadedScreen = ArtifactContext & { screen: Screen | null };

// The file's text: from the dev server while editing, bundled on the deployed site. Undefined when it isn't there.
export async function loadScreen({ proto, item }: ArtifactContext): Promise<LoadedScreen | undefined> {
  let source: string | undefined;
  if (import.meta.env.DEV) source = (await readSource(proto, item.path)).content;
  else {
    const tail = `/${proto.contributorKey}/${proto.id}/${item.path}`;
    const key = Object.keys(screenFiles).find(k => k.endsWith(tail));
    source = key ? await screenFiles[key]() : undefined;
  }
  return source === undefined ? undefined : { proto, item, screen: parseScreen(source) };
}

// Where the frame loads the page: under the studio's base path. Null where a page can't be framed: inside another
// frame (so a screen of a canvas never nests screens), or in a downloaded prototype, which has no other pages.
export function frameSource(address: string): string | null {
  if (typeof window === 'undefined' || window.self !== window.top || location.protocol === 'file:') return null;
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}${address}`;
}
