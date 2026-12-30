// The shapes a video is cut to, the sizes a finished one goes out at, and how its smaller copy is made: the one a version shows and a site plays.
import type { Size } from '../lib/take.ts';

/** Each shape at its full size, named as its edit's folder is. */
export const SHAPES: Record<string, Size> = {
  wide: { width: 1920, height: 1080 },
  screen: { width: 1920, height: 1200 },
  square: { width: 1080, height: 1080 },
  tall: { width: 1080, height: 1920 },
};

/** H.264 plays in every browser and is what the social sites ask for. `faststart` lets it play before it has all arrived. */
export const H264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart'];

/** The longer side of a video on a page, and the most it may weigh for each second: 5 Mb, so even a phone's connection keeps ahead of it. */
const WEB = 1600;
const MOST = ['-maxrate', '5M', '-bufsize', '10M'];
const even = (n: number) => Math.round(n / 2) * 2;

/** A shape's own size, and one for a page where that's smaller. */
export function sizesOf({ width, height }: Size) {
  const scale = WEB / Math.max(width, height);
  return [
    ...(scale < 1 ? [{ label: 'Web', width: even(width * scale), height: even(height * scale) }] : []),
    { label: 'Full', width, height },
  ];
}
export const webSize = (size: Size) => sizesOf(size)[0];

export const toWeb = ({ width, height }: Size) => ['-vf', `scale=${width}:${height}:flags=lanczos`, ...H264, '-preset', 'slow', '-crf', '26', ...MOST];
