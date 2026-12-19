import { useEffect, useRef, type CSSProperties } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { measure, STUDIO } from './book';
import { ClipItem, Loop, type Beat } from './clip';
import { COLUMNS, Detail, Details } from './grid';
import styles from './wow.module.css';
import film from '../hosted-media/rua.mp4';
import filmStill from '../hosted-media/rua.jpg';
import mixer from '../hosted-media/mixer.mp4';
import mixerStill from '../hosted-media/mixer.jpg';
import day from '../hosted-media/rua/strip-day.webp';
import golden from '../hosted-media/rua/strip-golden.webp';
import dusk from '../hosted-media/rua/strip-dusk.webp';
import night from '../hosted-media/rua/strip-night.webp';
import house from '../hosted-media/rua/house-1-house.webp';
import tiles from '../hosted-media/rua/house-2-tiles.webp';
import windows from '../hosted-media/rua/house-3-windows.webp';
import sky from '../hosted-media/rua/house-4-sky.webp';
import pavement from '../hosted-media/rua/house-5-pavement.webp';
import lamp from '../hosted-media/rua/house-6-lamp.webp';
import tile1500 from '../hosted-media/rua/tile-1500.jpg';
import tile1640 from '../hosted-media/rua/tile-1640.jpg';
import tile1700 from '../hosted-media/rua/tile-1700.jpg';
import tile1755 from '../hosted-media/rua/tile-1755.jpg';
import tile1880 from '../hosted-media/rua/tile-1880.jpg';
import tile1895 from '../hosted-media/rua/tile-1895.jpg';
import tile1960 from '../hosted-media/rua/tile-1960.jpg';

// Rua dos Azulejos on one sheet: a film of it in use, the street through a day, and three details of how it's made. The
// rest of the story belongs to its own case study.

export const RUA = `${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts`;
const clamp = (v: number) => Math.max(0, Math.min(1, v));

// `houses` is how much of the street each picture holds. They're cut between houses, so the light changes at a wall.
export const lights = [
  { name: 'Day', src: day, houses: 1269 },
  { name: 'Golden hour', src: golden, houses: 1334 },
  { name: 'Blue hour', src: dusk, houses: 1149 },
  { name: 'Night', src: night, houses: 1448 },
];

/** The whole street once, each part of it in its own light, so the day passes from left to right. */
function Street() {
  return (
    <div role="img" aria-label="The whole street, from day at its left end to night at its right" className="flex flex-col gap-y-5 md:flex-row">
      {[lights.slice(0, 2), lights.slice(2)].map(half => (
        <div key={half[0].name} className="flex min-w-0" style={{ flex: `${half[0].houses + half[1].houses} 1 0` }}>
          {half.map(l => (
            <div key={l.name} className="min-w-0" style={{ flex: `${l.houses} 1 0` }}>
              <p className="mb-3 text-[14px]">{l.name}</p>
              <img src={l.src} alt="" loading="lazy" className="block w-full" style={{ aspectRatio: `${l.houses} / 592` }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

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
    <div role="img" aria-label="A house in six layers: plaster, tiles, lit windows, sky, pavement and a lamp" className={`${styles.house} ${styles.dots}`}>
      {layers.map((src, i) => (
        <img key={src} src={src} alt="" loading="lazy" style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}

const beats: Beat[] = [
  { at: 0, say: 'The street paints its own name, tile by tile.' },
  { at: 8, say: 'Pick a tradition and colors, and tile a house of your own.' },
  { at: 20, say: 'Lift a tile off the wall to read its history.' },
];

export function Rua() {
  return (
    <>
      <ClipItem first name="Rua dos Azulejos" href={`${RUA}/k7m4p9r2v5w8x3z6`} src={film} poster={filmStill} beats={beats}>
        An interactive street in Lisbon. Walk it as the light and weather follow the real city, and make tiles for its walls.
      </ClipItem>
      {/* Under the film, so the left column only ever holds the names of projects. */}
      <div className={`${measure} ${COLUMNS} mt-10`}>
        <div className="min-w-0 md:col-span-8 md:col-start-5">
          <Street />
          <Details>
            <Detail name="Each house is six layers">
              <House />
            </Detail>
            <Detail name="Seven traditions of tile">
              <Wall />
            </Detail>
            <Detail name="A mixer I built for its sound">
              <Loop src={mixer} poster={mixerStill} label="The street's sound mixer, playing" className="aspect-square object-cover object-left-top" />
            </Detail>
          </Details>
        </div>
      </div>
    </>
  );
}
