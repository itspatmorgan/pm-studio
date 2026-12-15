// Lifts the lit windows out of a photo of a house at night, to lay over its photo by day. The two line up, so the light
// is whatever is warm and, at night, about as bright as it was in the sun.

const smooth = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const bright = (data: Uint8ClampedArray, at: number) => (data[at]! * 0.3 + data[at + 1]! * 0.59 + data[at + 2]! * 0.11) / 255;

/** No window is this close to the roof or the pavement, where a lamp's glint could pass for one. Shares of the height. */
const TOP = 0.07;
const BOTTOM = 0.88;

/** The windows alone, on nothing, the size of the photo by day. */
export function litWindows(day: HTMLImageElement, night: HTMLImageElement): HTMLCanvasElement {
  const { naturalWidth: width, naturalHeight: height } = day;
  const layer = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return { canvas, ctx: canvas.getContext('2d', { willReadFrequently: true })! };
  };
  const pixels = (photo: HTMLImageElement) => {
    const { ctx } = layer();
    ctx.drawImage(photo, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
  };
  const { data: before } = pixels(day);
  const windows = pixels(night);
  const { data } = windows;
  const light = new Float32Array(width * height);
  for (let i = 0; i < light.length; i++) {
    const y = i / width / height;
    if (y < TOP || y > BOTTOM) continue;
    const at = i * 4;
    const now = bright(data, at);
    light[i] =
      smooth(0.62, 1, now / Math.max(bright(before, at), 0.06)) *
      smooth(0.1, 0.26, now) *
      smooth(0.08, 0.2, (data[at]! - data[at + 2]!) / 255);
  }

  // A window is a patch of light. A fleck on its own is a glint on the wall.
  const around = blurred(light, width, height, Math.round(height / 100));
  for (let i = 0; i < light.length; i++) {
    const alpha = Math.max(0, (light[i]! * smooth(0.16, 0.3, around[i]!) - 0.08) / 0.92);
    data[i * 4 + 3] = alpha * 255;
  }
  const { canvas, ctx } = layer();
  ctx.putImageData(windows, 0, 0);
  return canvas;
}

/** The average of the square around each pixel, across and then down. */
function blurred(from: Float32Array, width: number, height: number, reach: number): Float32Array {
  const pass = (input: Float32Array, lines: number, length: number, at: (line: number, i: number) => number) => {
    const output = new Float32Array(input.length);
    for (let line = 0; line < lines; line++) {
      let sum = 0;
      for (let i = -reach; i < length; i++) {
        if (i + reach < length) sum += input[at(line, i + reach)]!;
        if (i - reach - 1 >= 0) sum -= input[at(line, i - reach - 1)]!;
        if (i >= 0) output[at(line, i)] = sum / (reach * 2 + 1);
      }
    }
    return output;
  };
  const across = pass(from, height, width, (y, x) => y * width + x);
  return pass(across, width, height, (x, y) => y * width + x);
}
