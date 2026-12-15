// Draws a layer of a take: its waveform, or its pitches over time, where a tick or a crackle stands out as a thin line.
const STEP = 64;

export type Shown = { mono: Float32Array; low: Float32Array; high: Float32Array; rate: number };

/** A whole track, from the clips on it. */
export function measure(parts: { clip: { at: number }; buffer: AudioBuffer }[], seconds: number, rate = 44100): Shown {
  const mono = new Float32Array(Math.ceil(seconds * rate));
  const steps = Math.ceil(mono.length / STEP);
  const low = new Float32Array(steps);
  const high = new Float32Array(steps);
  for (const { clip, buffer } of parts) {
    const [left, right] = [buffer.getChannelData(0), buffer.getChannelData(1)];
    const start = Math.round(clip.at * rate);
    for (let i = 0; i < left.length && start + i < mono.length; i++) {
      const [a, b] = [left[i]!, right[i]!];
      mono[start + i]! += (a + b) / 2;
      const s = Math.floor((start + i) / STEP);
      // Each side on its own, so nothing that differs between them cancels out of the picture.
      low[s] = Math.min(low[s]!, a, b);
      high[s] = Math.max(high[s]!, a, b);
    }
  }
  return { mono, low, high, rate };
}

/** How much louder each moment is drawn than it was recorded. */
export type GainAt = (seconds: number) => number;

/** Quiet sounds are drawn taller than they are, or most of the street would be a flat line. */
const tall = (value: number, gain: number) => Math.min(1, (Math.abs(value) * gain * 3) ** 0.55);

export function drawWave(canvas: HTMLCanvasElement, shown: Shown, from: number, to: number, gainAt: GainAt, color: string) {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;
  const middle = height / 2;
  const each = ((to - from) * shown.rate) / width;
  for (let x = 0; x < width; x++) {
    const start = from * shown.rate + x * each;
    const gain = gainAt(start / shown.rate);
    let min = 0;
    let max = 0;
    if (each >= STEP) {
      for (let s = Math.floor(start / STEP); s <= Math.floor((start + each) / STEP); s++) {
        min = Math.min(min, shown.low[s] ?? 0);
        max = Math.max(max, shown.high[s] ?? 0);
      }
    } else {
      min = max = shown.mono[Math.floor(start)] ?? 0;
      for (let i = Math.floor(start); i <= Math.floor(start + each) + 1; i++) {
        min = Math.min(min, shown.mono[i] ?? 0);
        max = Math.max(max, shown.mono[i] ?? 0);
      }
    }
    const up = max > 0 ? tall(max, gain) : -tall(max, gain);
    const down = min < 0 ? tall(min, gain) : -tall(min, gain);
    ctx.fillRect(x, middle - up * middle, 1, Math.max(1, (up + down) * middle));
  }
}

const SIZE = 1024;
const turn = Array.from({ length: SIZE / 2 }, (_, i) => [Math.cos((2 * Math.PI * i) / SIZE), -Math.sin((2 * Math.PI * i) / SIZE)] as const);
const flip = Uint16Array.from({ length: SIZE }, (_, i) => {
  let out = 0;
  for (let bit = 0; bit < 10; bit++) out |= ((i >> bit) & 1) << (9 - bit);
  return out;
});

/** How much of each pitch there is in `window` samples around `at`. A short window catches something short. */
function pitches(mono: Float32Array, at: number, window: number, re: Float32Array, im: Float32Array) {
  im.fill(0);
  re.fill(0);
  const start = Math.round(at - window / 2);
  for (let i = 0; i < window; i++) re[flip[i]!] = (mono[start + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / window));
  for (let span = 2; span <= SIZE; span *= 2) {
    const half = span / 2;
    const stride = SIZE / span;
    for (let i = 0; i < SIZE; i += span)
      for (let k = 0; k < half; k++) {
        const [c, s] = turn[k * stride]!;
        const b = i + k + half;
        const x = re[b]! * c - im[b]! * s;
        const y = re[b]! * s + im[b]! * c;
        re[b] = re[i + k]! - x;
        im[b] = im[i + k]! - y;
        re[i + k]! += x;
        im[i + k]! += y;
      }
  }
}

const LOWEST = 80;
const HIGHEST = 16000;

export function drawPitch(canvas: HTMLCanvasElement, shown: Shown, from: number, to: number, gainAt: GainAt, color: string) {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const columns = Math.ceil(width / 2);
  const rows = Math.ceil(height / 2);
  const each = ((to - from) * shown.rate) / columns;
  const window = each < 200 ? 256 : 512;
  // Zoomed out, a column covers more than one look, so it takes the loudest of a few.
  const looks = Math.min(4, Math.max(1, Math.ceil(each / window)));
  const [r, g, b] = color.match(/\w\w/g)!.map(part => Number.parseInt(part, 16));
  const picture = new ImageData(columns, rows);
  const re = new Float32Array(SIZE);
  const im = new Float32Array(SIZE);
  const bins = Array.from({ length: rows + 1 }, (_, row) => ((LOWEST * (HIGHEST / LOWEST) ** (row / rows)) / shown.rate) * SIZE);
  const sound = new Float32Array(rows);
  for (let x = 0; x < columns; x++) {
    sound.fill(0);
    for (let look = 0; look < looks; look++) {
      pitches(shown.mono, from * shown.rate + (x + (look + 0.5) / looks) * each, window, re, im);
      for (let row = 0; row < rows; row++) {
        let most = 0;
        for (let bin = Math.floor(bins[row]!); bin <= Math.floor(bins[row + 1]!); bin++) most = Math.max(most, re[bin]! ** 2 + im[bin]! ** 2);
        // Higher pitches are quieter in anything real, so they're lifted to be seen.
        sound[row] = Math.max(sound[row]!, (most * (row / rows + 0.15) * 6) / window ** 2);
      }
    }
    const gain = gainAt(from + (x * each) / shown.rate);
    for (let row = 0; row < rows; row++) {
      const dB = 10 * Math.log10(sound[row]! * gain * gain + 1e-12);
      const strength = Math.max(0, Math.min(1, (dB + 92) / 52));
      const i = ((rows - 1 - row) * columns + x) * 4;
      // Up to the layer's color, then on to white.
      const white = Math.max(0, strength - 0.7) / 0.3;
      picture.data[i] = r! + (255 - r!) * white;
      picture.data[i + 1] = g! + (255 - g!) * white;
      picture.data[i + 2] = b! + (255 - b!) * white;
      picture.data[i + 3] = 255 * Math.min(1, strength / 0.7) ** 1.4;
    }
  }
  const small = new OffscreenCanvas(columns, rows);
  small.getContext('2d')!.putImageData(picture, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, width, height);
}
