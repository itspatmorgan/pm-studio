// Cuts the sky out of a house's photo along its roof tiles, so the street's one sky can stand in for it.

/** How far down a photo to look for the roof, as a share of its height. */
export const ROOF_BAND = 0.09;

/** A mask as wide as the photo and ROOF_BAND of it tall: solid where the photo shows sky, clear from the roof down. */
export function skyMask(photo: HTMLImageElement | ImageBitmap): HTMLCanvasElement {
  const [width, naturalHeight] = photo instanceof HTMLImageElement ? [photo.naturalWidth, photo.naturalHeight] : [photo.width, photo.height];
  const height = Math.round(naturalHeight * ROOF_BAND);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(photo, 0, 0);
  const picture = ctx.getImageData(0, 0, width, height);
  const { data } = picture;

  // The sky's own color, from the top few rows, where there is nothing else. A sky lightens toward the roofs, so each
  // column follows its own sky down as it goes, and only a sudden change is a roof.
  const sky = [0, 0, 0];
  const sampled = width * 8;
  for (let at = 0; at < sampled * 4; at += 4) for (let i = 0; i < 3; i++) sky[i]! += data[at + i]! / sampled;
  const unlike = (x: number, y: number, from = sky) => {
    const at = (y * width + x) * 4;
    return Math.hypot(data[at]! - from[0]!, data[at + 1]! - from[1]!, data[at + 2]! - from[2]!);
  };

  // A roof tile is solid for several pixels down. A bird or a stray wire isn't, and goes with the sky.
  const solid = Math.max(4, Math.round(naturalHeight / 180));
  for (let x = 0; x < width; x++) {
    const above = [...sky];
    let roof = 0;
    for (let run = 0; roof < height && run < solid; roof++) {
      run = unlike(x, roof, above) > 42 ? run + 1 : 0;
      if (run === 0) for (let i = 0; i < 3; i++) above[i] = above[i]! * 0.8 + data[(roof * width + x) * 4 + i]! * 0.2;
    }
    if (roof < height) roof -= solid;
    for (let y = 0; y < height; y++) {
      // The tile's outermost pixels are part sky, so the cut softens over them.
      const alpha = y < roof ? 1 : y < roof + 2 ? Math.max(0, 1 - unlike(x, y, above) / 110) : 0;
      data[(y * width + x) * 4 + 3] = alpha * 255;
    }
  }
  ctx.putImageData(picture, 0, 0);
  return canvas;
}

/**
 * A photo to cut a sky mask from, decoded away from the page's main thread where the browser can. The street asks for
 * one per house while its opening plays, and decoding them all on the main thread stalls the opening on a phone.
 */
export async function photoAside(url: string): Promise<ImageBitmap> {
  // Once the house's own picture has it, so the photo is downloaded once and then read from the cache.
  const loading = new Image();
  loading.src = url;
  await new Promise((resolve, reject) => {
    loading.onload = resolve;
    loading.onerror = reject;
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return createImageBitmap(await response.blob());
}
