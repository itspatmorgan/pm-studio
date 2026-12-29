// The drainpipes and lamps are cut-out photos in the street's color of light. Tinting them as they're drawn took a mask
// and a blend over every one along the street, which Safari can drop for a frame as the street moves, and a filter, which
// Safari leaves out of the pictures a change of light fades between: the lamps lost their metal. So each light's
// version is drawn here once, a plain picture with its own transparency.
import { loadImage } from './tiledHouse';

/** What `filter: brightness() contrast() saturate()` does, on the picture's own pixels. */
function grade(pixels: Uint8ClampedArray, [bright, contrast, saturate]: number[]) {
  const by = (c: number) => Math.min(255, Math.max(0, (Math.min(255, c * bright!) - 127.5) * contrast! + 127.5));
  for (let i = 0; i < pixels.length; i += 4) {
    const r = by(pixels[i]!);
    const g = by(pixels[i + 1]!);
    const b = by(pixels[i + 2]!);
    const grey = (0.213 * r + 0.715 * g + 0.072 * b) * (1 - saturate!);
    pixels[i] = grey + r * saturate!;
    pixels[i + 1] = grey + g * saturate!;
    pixels[i + 2] = grey + b * saturate!;
  }
}

/** A cut-out photo multiplied by `tint` (any CSS color) and graded as `light` (a CSS filter) would, `height` pixels tall, as a picture's address, decoded. */
export async function tintCutout(url: string, tint: string, light: string, height: number): Promise<string> {
  const photo = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.height = height;
  canvas.width = Math.max(1, Math.round((photo.naturalWidth * height) / photo.naturalHeight));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return url;
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Multiplying filled the clear parts too, so only what the photo covers is kept.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  const picture = ctx.getImageData(0, 0, canvas.width, canvas.height);
  grade(picture.data, ['brightness', 'contrast', 'saturate'].map(name => Number(light.match(`${name}\\(([\\d.]+)`)?.[1] ?? 1)));
  ctx.putImageData(picture, 0, 0);
  // A short address for the picture, not the picture itself as text, which the page's styles would read again each time
  // they change.
  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/png'));
  if (!blob) return url;
  const address = URL.createObjectURL(blob);
  await Object.assign(new Image(), { src: address }).decode().catch(() => {});
  return address;
}
