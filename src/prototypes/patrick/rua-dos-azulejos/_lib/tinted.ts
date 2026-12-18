// The drainpipes and lamps are cut-out photos in the street's color of light. Tinting them as they're drawn took a mask
// and a blend over every one along the street, which Safari can drop for a frame as the street moves. So each light's
// version is drawn here once, a plain picture with its own transparency.
import { loadImage } from './tiledHouse';

/** A cut-out photo multiplied by `tint` (any CSS color), `height` pixels tall, as a picture's address, decoded. */
export async function tintCutout(url: string, tint: string, height: number): Promise<string> {
  const photo = await loadImage(url);
  const canvas = document.createElement('canvas');
  canvas.height = height;
  canvas.width = Math.max(1, Math.round((photo.naturalWidth * height) / photo.naturalHeight));
  const ctx = canvas.getContext('2d');
  if (!ctx) return url;
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Multiplying filled the clear parts too, so only what the photo covers is kept.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  // A short address for the picture, not the picture itself as text, which the page's styles would read again each time
  // they change.
  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/png'));
  if (!blob) return url;
  const address = URL.createObjectURL(blob);
  await Object.assign(new Image(), { src: address }).decode().catch(() => {});
  return address;
}
