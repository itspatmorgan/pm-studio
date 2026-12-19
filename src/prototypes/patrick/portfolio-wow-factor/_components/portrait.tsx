import { useEffect, useRef, useState } from 'react';
import { palettes } from '@/systems/website/components/pattern-engine';
import { useDark } from '@/systems/website/components/theme-hooks';

// A photo drawn as a fine diagonal hatch, the line the subdivision drawings are made of: one ink, each line as wide
// as the photo is dark there. The plain wall behind the subject is left as paper. A face only reads the right way round,
// so dark mode keeps the dark lines and prints them on a warm sheet, the art's own light ink, rather than inverting.
// Hovering or pressing shows the photo itself.

const DARK_PRINT = { ink: '#1d1410', paper: `color-mix(in oklab, ${palettes.dark.ink} 78%, #1d1410)` };

type Tones = { w: number; h: number; tone: Float32Array; wall: Float32Array };
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** The photo's tones with a little local contrast, so features hold in a few lines, and how much of each spot is wall. */
function readTones(img: HTMLImageElement): Tones | null {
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
  const wall = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let n = 0;
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue;
          sum += plain[(y + dy) * w + x + dx];
          n++;
        }
      wall[y * w + x] = sum / n;
    }
  return { w, h, tone, wall };
}

function engrave(canvas: HTMLCanvasElement, { w, h, tone, wall }: Tones, dark: boolean) {
  const ctx = canvas.getContext('2d');
  // Layout size, not the box on screen: a canvas preview scales the page down.
  const cssW = canvas.offsetWidth;
  const cssH = canvas.offsetHeight;
  if (!ctx || !cssW) return;
  // Always at least two pixels to one, so the lines stay smooth on any screen.
  const dpr = Math.max(2, Math.min(3, window.devicePixelRatio || 1));
  const W = (canvas.width = Math.round(cssW * dpr));
  const H = (canvas.height = Math.round(cssH * dpr));
  const pitch = Math.max(1.8, Math.min(2.4, cssW / 125)) * dpr;
  const ink = parseInt((dark ? DARK_PRINT : palettes.light).ink.slice(1), 16);
  const out = ctx.createImageData(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      // Distance across the lines, and the point on the nearest line's center, where the photo is read.
      const across = (x + y) * Math.SQRT1_2;
      const off = across - Math.round(across / pitch) * pitch;
      const px = Math.max(0, Math.min(w - 1, Math.floor(((x - off * Math.SQRT1_2) / W) * w)));
      const py = Math.max(0, Math.min(h - 1, Math.floor(((y - off * Math.SQRT1_2) / H) * h)));
      const i = py * w + px;
      const l = tone[i];
      const amount = Math.min(dark ? 0.72 : 0.6, clamp((0.8 - l) / 0.72) ** 1.15) * (1 - wall[i]);
      if (amount < 0.04) continue;
      const o = (y * W + x) * 4;
      out.data[o] = ink >> 16;
      out.data[o + 1] = (ink >> 8) & 255;
      out.data[o + 2] = ink & 255;
      out.data[o + 3] = 255 * clamp((amount * pitch) / 2 - Math.abs(off) + 0.5);
    }
  ctx.putImageData(out, 0, 0);
}

export function Portrait({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const root = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tones, setTones] = useState<Tones | null>(null);
  const [photo, setPhoto] = useState(false);
  const dark = useDark(root);

  useEffect(() => {
    let live = true;
    const img = new Image();
    img.onload = () => live && setTones(readTones(img));
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !tones) return;
    const resize = new ResizeObserver(() => engrave(canvas, tones, dark));
    resize.observe(canvas);
    return () => resize.disconnect();
  }, [tones, dark]);

  return (
    <button ref={root} type="button" aria-pressed={photo} aria-label={`${alt}. Show the photo`} onClick={() => setPhoto(p => !p)} className={`group/portrait relative block w-full cursor-pointer ${className}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" style={dark ? { background: DARK_PRINT.paper } : undefined} />
      {/* Until the drawing is ready, or if it can't be made, the photo shows. */}
      <img src={src} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-500 motion-reduce:transition-none ${tones && !photo ? 'opacity-0 [@media(hover:hover)]:group-hover/portrait:opacity-100' : ''}`} />
    </button>
  );
}
