import { useEffect, useRef, type CSSProperties } from 'react';
import house from '../../assets/hosted-media/street/house-1-house.webp';
import tiles from '../../assets/hosted-media/street/house-2-tiles.webp';
import windows from '../../assets/hosted-media/street/house-3-windows.webp';
import sky from '../../assets/hosted-media/street/house-4-sky.webp';
import pavement from '../../assets/hosted-media/street/house-5-pavement.webp';
import lamp from '../../assets/hosted-media/street/house-6-lamp.webp';
import tile1500 from '../../assets/hosted-media/street/tile-1500.jpg';
import tile1640 from '../../assets/hosted-media/street/tile-1640.jpg';
import tile1700 from '../../assets/hosted-media/street/tile-1700.jpg';
import tile1755 from '../../assets/hosted-media/street/tile-1755.jpg';
import tile1880 from '../../assets/hosted-media/street/tile-1880.jpg';
import tile1895 from '../../assets/hosted-media/street/tile-1895.jpg';
import tile1960 from '../../assets/hosted-media/street/tile-1960.jpg';
import { dots } from '../figure';
import { useReduced } from '../theme-hooks';
import styles from './street.module.css';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const traditions = [tile1500, tile1640, tile1700, tile1755, tile1880, tile1895, tile1960];
const HOLD = 3600;
const LAY = 1300;
const TURN = 260;
const SIDE = 5;

/** A wall laid in one tradition after another, a tile at a time. Tiles also turn over under the pointer. */
export function Wall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const still = reduced || document.documentElement.dataset.previewSurface === 'embed';
    const pictures = traditions.map(src => {
      const img = new Image();
      img.src = src;
      return img;
    });
    const cells = Array.from({ length: SIDE * SIDE }, () => ({ from: 0, to: 0, start: 0 }));
    let size = 0;
    let raf = 0;
    let seen = false;
    let current = 0;
    let since = 0;
    let over = -1;

    const paint = (i: number, now: number) => {
      const c = cells[i];
      const k = c.from === c.to ? 1 : clamp((now - c.start) / TURN);
      const img = pictures[k < 0.5 ? c.from : c.to];
      const x = (i % SIDE) * size;
      const y = Math.floor(i / SIDE) * size;
      // A tile turning over: it narrows to its edge, then opens as the next one.
      const w = k === 1 ? size : size * Math.abs(1 - 2 * k);
      ctx.fillStyle = '#3b2c20';
      ctx.fillRect(x, y, size, size);
      if (img.complete && img.naturalWidth) ctx.drawImage(img, x + (size - w) / 2, y, Math.max(0, w - 1), size - 1);
      if (k === 1) c.from = c.to;
    };
    const all = () => cells.forEach((_, i) => paint(i, performance.now()));
    const draw = (now: number) => {
      raf = 0;
      since ||= now;
      if (now - since > HOLD + LAY) {
        since = now;
        current = (current + 1) % traditions.length;
        for (const c of cells) {
          c.to = current;
          c.start = now + Math.random() * LAY;
        }
      }
      cells.forEach((c, i) => c.from !== c.to && paint(i, now));
      if (seen) raf = requestAnimationFrame(draw);
    };
    const fit = () => {
      const side = Math.round(el.offsetWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!side) return;
      size = side / SIDE;
      el.width = side;
      el.height = side;
      all();
    };
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const i = Math.floor(((e.clientY - box.top) / box.height) * SIDE) * SIDE + Math.floor(((e.clientX - box.left) / box.width) * SIDE);
      if (i === over || !cells[i] || still) return;
      over = i;
      cells[i].to = (cells[i].to + 1) % traditions.length;
      cells[i].start = performance.now();
    };
    pictures.forEach(p => p.addEventListener('load', all));
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !raf && !still) raf = requestAnimationFrame(draw);
    });
    watch.observe(el);
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      watch.disconnect();
      pictures.forEach(p => p.removeEventListener('load', all));
      el.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);
  return <canvas ref={canvas} role="img" aria-label="A wall of Portuguese tiles, relaid in seven traditions" className="block aspect-square w-full" />;
}

const layers = [house, tiles, windows, sky, pavement, lamp];

/** One house as the layers it's made of. Pointing at it puts it back together. */
export function House() {
  return (
    <div role="img" aria-label="A house in six layers: plaster, tiles, lit windows, sky, pavement and a lamp" className={`${styles.house} ${dots}`}>
      {layers.map((src, i) => (
        <img key={src} src={src} alt="" loading="lazy" style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}

