// Hands Excalidraw the pictures a canvas shows (pictures.ts), by address, as they're needed.
import { useEffect } from 'react';
import type { BinaryFileData, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import type { Artifact, Prototype } from '@/platform/app/data/types';
import { rootOf } from '@/platform/core/roots';
import { canvasPictures } from './loader';
import { pictureOf } from './pictures';

export function usePictures(api: ExcalidrawImperativeAPI | null, proto: Prototype, item: Artifact) {
  const canvas = `/${rootOf(proto.contributorKey, proto.id)}/${item.path}`;
  useEffect(() => {
    if (!api) return undefined;
    let active = true;
    // The dev server serves the files where they are, so one added a moment ago shows. The published site has only
    // those its canvases had when it was built, under the names it gave them.
    const published = import.meta.env.DEV ? undefined : canvasPictures[canvas]?.();
    const addressOf = async (picture: string) =>
      import.meta.env.DEV
        ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${new URL(picture, `http://canvas${encodeURI(canvas)}`).pathname}`
        : (await published)?.[picture];
    const asked = new Set<string>();
    const add = async () => {
      const wanted = api.getSceneElements().flatMap(el => pictureOf(el) ?? []);
      const fresh = [...new Set(wanted)].filter(picture => !asked.has(picture));
      if (!fresh.length) return;
      for (const picture of fresh) asked.add(picture);
      const files = await Promise.all(
        fresh.map(async picture => ({
          id: picture,
          dataURL: await addressOf(picture),
          mimeType: 'image/webp',
          created: 0,
        })),
      );
      // Excalidraw sets an image's source to `dataURL`, so an address does as well as the bytes.
      if (active) api.addFiles(files.filter(file => file.dataURL) as unknown as BinaryFileData[]);
    };
    void add();
    const stop = api.onChange(() => void add());
    return () => {
      active = false;
      stop();
    };
  }, [api, canvas]);
}
