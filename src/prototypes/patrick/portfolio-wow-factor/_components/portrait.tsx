import { useEffect, useRef, useState, type RefObject } from 'react';
import { palettes } from '@/systems/website/components/pattern-engine';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';

// A photo drawn as a fine diagonal hatch, the line the subdivision drawings are made of. On the light page it's ink on
// paper: each line is as wide as the photo is dark there. On the dark page it's a scratchboard: the same lines, scraped
// out of the black where the light falls, so the face reads the right way round and nothing glows. The plain wall
// behind the subject is left as the page. Pointing at it, or a press, resolves it into the photo a pixel at a time.

const SCRATCH = '#b9a48b';
/** The photo's pixels, in CSS px, and how long they take to fill in. */
const CELL = 12;
const RESOLVE = 520;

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
  const ink = parseInt((dark ? SCRATCH : palettes.light.ink).slice(1), 16);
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
      // Scraped out, a little light stays in the darkest parts, so the shirt and hair keep their outline.
      const amount = (dark ? 0.1 + 0.62 * clamp((l - 0.12) / 0.78) ** 1.25 : Math.min(0.6, clamp((0.8 - l) / 0.72) ** 1.15)) * (1 - wall[i]);
      if (amount < 0.04) continue;
      const o = (y * W + x) * 4;
      out.data[o] = ink >> 16;
      out.data[o + 1] = (ink >> 8) & 255;
      out.data[o + 2] = ink & 255;
      out.data[o + 3] = 255 * clamp((amount * pitch) / 2 - Math.abs(off) + 0.5);
    }
  ctx.putImageData(out, 0, 0);
}

/** Draws the photo over the drawing in pixels, in a scattered order, and takes it away the same way. */
function usePhoto(canvas: RefObject<HTMLCanvasElement | null>, src: string, show: boolean, reduced: boolean) {
  const through = useRef(0);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || (!show && !through.current)) return;
    const img = new Image();
    let raf = 0;
    let last = 0;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cols = Math.ceil(w / CELL);
    const rows = Math.ceil(h / CELL);
    const draw = (now: number) => {
      last ||= now;
      const step = reduced ? 1 : (now - last) / RESOLVE;
      last = now;
      through.current = Math.max(0, Math.min(1, through.current + (show ? step : -step)));
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.scale(dpr, dpr);
      ctx.beginPath();
      for (let i = 0; i < cols * rows; i++) {
        // A fixed scatter, so the pixels that arrive first leave last.
        const order = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
        if (order < through.current || through.current === 1) ctx.rect((i % cols) * CELL, Math.floor(i / cols) * CELL, CELL, CELL);
      }
      ctx.clip();
      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      ctx.drawImage(img, (w - img.naturalWidth * scale) / 2, (h - img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale);
      if (show ? through.current < 1 : through.current > 0) raf = requestAnimationFrame(draw);
    };
    img.onload = () => {
      raf = requestAnimationFrame(draw);
    };
    img.src = src;
    return () => {
      img.onload = null;
      cancelAnimationFrame(raf);
    };
  }, [canvas, src, show, reduced]);
}

export function Portrait({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const root = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tones, setTones] = useState<Tones | null>(null);
  const photoRef = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState(false);
  const [over, setOver] = useState(false);
  const dark = useDark(root);
  usePhoto(photoRef, src, photo || over, useReduced());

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
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
      <canvas ref={photoRef} aria-hidden="true" className="absolute inset-0 size-full" />
      {/* Until the drawing is ready, or if it can't be made, the photo shows. */}
      {!tones && <img src={src} alt="" className="absolute inset-0 size-full object-cover" />}
    </button>
  );
}
