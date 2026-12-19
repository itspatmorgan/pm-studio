import { useEffect, useRef, useState } from 'react';
import { palettes } from '@/systems/website/components/pattern-engine';
import { useDark } from '@/systems/website/components/theme-hooks';
import { useInk } from './inks';
import styles from './wow.module.css';

// A photo drawn as a fine diagonal hatch, the line the subdivision drawings are made of. On the light page it's ink on
// paper: each line is as wide as the photo is dark there. On the dark page it's a scratchboard: the same lines, scraped
// out of the black where the light falls, so the face reads the right way round and nothing glows. The plain wall
// behind the subject is left as the page. It's drawn in once, with a soft sweep from the corner across its lines, and
// pointing at it, or a press, sweeps the photo in the same way.

const SCRATCH = '#b9a48b';

export type Tones = { w: number; h: number; tone: Float32Array; wall: Float32Array };
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The photo's tones with a little local contrast, so features hold in a few lines, and how much of each spot is wall. */
export function readTones(img: HTMLImageElement): Tones | null {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const read = (source: CanvasImageSource, sw: number, sh: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx?.drawImage(source, 0, 0, sw, sh);
    return { canvas, data: ctx?.getImageData(0, 0, sw, sh).data };
  };
  const photo = read(img, w, h);
  // Small and back up again: a blur every browser has.
  const soft = read(read(img, Math.round(w / 14), Math.round(h / 14)).canvas, w, h);
  if (!photo.data || !soft.data) return null;
  const light = (d: Uint8ClampedArray, i: number) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
  const tone = new Float32Array(w * h);
  const plain = new Uint8Array(w * h);
  for (let i = 0; i < tone.length; i++) {
    const l = light(photo.data, i);
    tone[i] = clamp(l + 0.6 * (l - light(soft.data, i)));
    const [r, g, b] = [photo.data[i * 4], photo.data[i * 4 + 1], photo.data[i * 4 + 2]];
    const max = Math.max(r, g, b);
    // The wall is light and nearly gray; skin is light but warm.
    plain[i] = l > 0.45 && (max - Math.min(r, g, b)) / max < 0.2 ? 1 : 0;
  }
  // Only what reaches the photo's edge is wall: teeth are as light and gray, and belong to the face.
  const queue: number[] = [];
  const take = (i: number) => {
    if (plain[i] !== 1) return;
    plain[i] = 2;
    queue.push(i);
  };
  for (let x = 0; x < w; x++) {
    take(x);
    take((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    take(y * w);
    take(y * w + w - 1);
  }
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) {
    if (i % w > 0) take(i - 1);
    if (i % w < w - 1) take(i + 1);
    if (i >= w) take(i - w);
    if (i < w * (h - 1)) take(i + w);
  }
  const wall = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let n = 0;
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
          sum += plain[(y + dy) * w + x + dx] === 2 ? 1 : 0;
          n++;
        }
      wall[y * w + x] = sum / n;
    }
  return { w, h, tone, wall };
}

function engrave(canvas: HTMLCanvasElement, { w, h, tone, wall }: Tones, dark: boolean, fine: boolean, color = dark ? SCRATCH : palettes.light.ink) {
  const ctx = canvas.getContext('2d');
  // Layout size, not the box on screen: a canvas preview scales the page down.
  const cssW = canvas.offsetWidth;
  const cssH = canvas.offsetHeight;
  if (!ctx || !cssW) return;
  // Always at least two pixels to one, so the lines stay smooth on any screen.
  const dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
  const W = (canvas.width = Math.round(cssW * dpr));
  const H = (canvas.height = Math.round(cssH * dpr));
  const pitch = (fine ? 1.9 : Math.max(1.8, Math.min(2.4, cssW / 125))) * dpr;
  // It fills the frame, as the photo does.
  const k = Math.min(w / W, h / H);
  const [left, top] = [(w - W * k) / 2, (h - H * k) / 2];
  const ink = parseInt(color.slice(1), 16);
  const out = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // Distance across the lines, and the point on the nearest line's center, where the photo is read.
      const across = (x + y) * Math.SQRT1_2;
      const off = across - Math.round(across / pitch) * pitch;
      const px = Math.max(0, Math.min(w - 1, Math.floor(left + (x - off * Math.SQRT1_2) * k)));
      const py = Math.max(0, Math.min(h - 1, Math.floor(top + (y - off * Math.SQRT1_2) * k)));
      const i = py * w + px;
      const l = tone[i];
      // Scraped out, a little light stays in the darkest parts, so the shirt and hair keep their outline.
      const amount = (dark ? 0.1 + 0.62 * clamp((l - 0.12) / 0.78) ** 1.25 : Math.min(0.6, clamp((0.8 - l) / 0.72) ** 1.15)) * (fine ? 1 : 1 - wall[i]);
      if (amount < 0.04) continue;
      const o = (y * W + x) * 4;
      out.data[o] = ink >> 16;
      out.data[o + 1] = (ink >> 8) & 255;
      out.data[o + 2] = ink & 255;
      out.data[o + 3] = 255 * clamp((amount * pitch) / 2 - Math.abs(off) + 0.5);
    }
  ctx.putImageData(out, 0, 0);
}

export function Portrait({ src, alt, className = '', shown, fine = false }: { src: string; alt: string; className?: string; /** Sweeps the photo in from outside. */ shown?: boolean; /** A whole scene, in finer lines, with nothing left out. */ fine?: boolean }) {
  const root = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tones, setTones] = useState<Tones | null>(null);
  const [failed, setFailed] = useState(false);
  const [photo, setPhoto] = useState(false);
  const [over, setOver] = useState(false);
  const dark = useDark(root);
  const color = useInk(dark)?.ink;

  useEffect(() => {
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (!live) return;
      const read = readTones(img);
      setTones(read);
      setFailed(!read);
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !tones) return;
    const resize = new ResizeObserver(() => engrave(canvas, tones, dark, fine, color));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [tones, dark, fine, color]);

  return (
    <button
      ref={root}
      type="button"
      aria-pressed={photo}
      aria-label={`${alt}. Show the photo`}
      onClick={() => setPhoto(p => !p)}
      onPointerEnter={e => e.pointerType === 'mouse' && setOver(true)}
      onPointerLeave={() => setOver(false)}
      className={`relative block w-full cursor-pointer ${className}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" data-shown={tones ? '' : undefined} className={`${styles.sweep} absolute inset-0 size-full`} />
      {/* If the drawing can't be made, the photo shows. */}
      <img src={src} alt="" data-shown={photo || over || shown || failed ? '' : undefined} className={`${styles.sweep} absolute inset-0 size-full object-cover`} />
    </button>
  );
}
