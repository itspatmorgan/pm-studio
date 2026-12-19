import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { measure, serif, STUDIO } from './book';
import { Clip, type Beat } from './clip';
import { Pixel, usePixel } from './pixel-line';
import { scrollParent } from './work';
import styles from './wow.module.css';
import film from '../hosted-media/rua.mp4';
import filmStill from '../hosted-media/rua.jpg';
import mixer from '../hosted-media/mixer.mp4';
import mixerStill from '../hosted-media/mixer.jpg';
import day from '../hosted-media/rua/street-day.webp';
import golden from '../hosted-media/rua/street-golden.webp';
import dusk from '../hosted-media/rua/street-dusk.webp';
import night from '../hosted-media/rua/street-night.webp';
import house from '../hosted-media/rua/house-1-house.webp';
import tiles from '../hosted-media/rua/house-2-tiles.webp';
import windows from '../hosted-media/rua/house-3-windows.webp';
import sky from '../hosted-media/rua/house-4-sky.webp';
import pavement from '../hosted-media/rua/house-5-pavement.webp';
import lamp from '../hosted-media/rua/house-6-lamp.webp';
import phoneDesign from '../hosted-media/rua/phone-design.webp';
import phoneTile from '../hosted-media/rua/phone-tile.webp';
import phoneRain from '../hosted-media/rua/phone-rain.webp';
import wideNight from '../hosted-media/rua/wide-night.webp';
import wideRain from '../hosted-media/rua/wide-rain.webp';
import tile1500 from '../hosted-media/rua/tile-1500.jpg';
import tile1640 from '../hosted-media/rua/tile-1640.jpg';
import tile1700 from '../hosted-media/rua/tile-1700.jpg';
import tile1755 from '../hosted-media/rua/tile-1755.jpg';
import tile1880 from '../hosted-media/rua/tile-1880.jpg';
import tile1895 from '../hosted-media/rua/tile-1895.jpg';
import tile1960 from '../hosted-media/rua/tile-1960.jpg';

// Rua dos Azulejos, told with the pictures it's made of: the whole street from day to night, a film of it in use, the
// tiles, one house pulled apart, and the mixer built for its sound. Scrolling moves the light and the layers; nothing
// here holds the page still.

const RUA = `${STUDIO}/prototypes/fjyyzgfcb0h6dd6e/artifacts`;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const isStill = () => document.documentElement.dataset.previewSurface === 'embed';

/** Calls back with how far an element has crossed the window: 0 as its top enters, 1 as its bottom leaves. */
function useCrossing(ref: RefObject<HTMLElement | null>, onMove: (p: number) => void, rest: number, off: boolean) {
  const call = useRef(onMove);
  call.current = onMove;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (off || isStill()) {
      call.current(rest);
      return;
    }
    const scroller = scrollParent(el);
    let raf = 0;
    const update = () => {
      raf = 0;
      const box = el.getBoundingClientRect();
      if (box.bottom < -200 || box.top > window.innerHeight + 200) return;
      call.current(clamp((window.innerHeight - box.top) / (window.innerHeight + box.height)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    call.current(0);
    update();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, rest, off]);
}

const lights = [
  { name: 'Day', src: day },
  { name: 'Golden hour', src: golden },
  { name: 'Blue hour', src: dusk },
  { name: 'Night', src: night },
];

/** The whole street, edge to edge. It slides past and the sun goes down as you scroll by. */
function Street() {
  const root = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(1);
  const { pixel, place } = usePixel(names);
  const reduced = useReduced();
  useCrossing(
    root,
    p => {
      const el = strip.current;
      if (!el || !root.current) return;
      // The light changes while the street is well inside the window.
      const t = clamp((p - 0.28) / 0.46) * lights.length;
      const i = Math.min(lights.length - 1, Math.floor(t));
      const room = el.offsetWidth - root.current.offsetWidth;
      el.style.transform = `translate3d(${-room * clamp(0.02 + p * 0.62)}px, 0, 0)`;
      // Each light lies over the one before it and fades in at the end of its turn.
      [...el.children].forEach((img, n) => ((img as HTMLElement).style.opacity = String(n ? clamp((t - n + 0.35) / 0.5) : 1)));
      setAt(i);
      place(names.current?.querySelectorAll<HTMLElement>('[data-light]')[i], t - i);
    },
    0.5,
    reduced,
  );
  return (
    <figure>
      <div ref={root} role="img" aria-label="Ten tiled houses on a Lisbon street, as day turns to night" className="relative h-[clamp(240px,38vw,560px)] overflow-hidden">
        <div ref={strip} className="absolute inset-y-0 left-0 aspect-[5200/592] h-full will-change-transform">
          {lights.map((l, i) => (
            <img key={l.name} src={l.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full max-w-none" style={{ opacity: i ? 0 : 1 }} />
          ))}
        </div>
      </div>
      <figcaption className={`${measure} mt-5`}>
        <div ref={names} className={`${styles.newsreader} relative flex flex-wrap gap-x-7 gap-y-2 text-[1rem] md:text-[1.125rem]`}>
          {lights.map((l, i) => (
            <span key={l.name} data-light className={`pb-1 transition-colors ${i === at ? 'text-foreground' : 'text-muted-foreground/70'}`}>
              {l.name}
            </span>
          ))}
          <Pixel ref={pixel} />
        </div>
      </figcaption>
    </figure>
  );
}

const traditions = [
  { name: 'Hispano-Moresque', years: 'Early 1500s', src: tile1500 },
  { name: 'Pattern carpets', years: '1600s', src: tile1640 },
  { name: 'Blue and white', years: '1690–1750', src: tile1700 },
  { name: 'Pombaline', years: '1755–1800', src: tile1755 },
  { name: 'Facade tiles, stenciled', years: '1840–1910', src: tile1880 },
  { name: 'Facade tiles, painted', years: '1840–1910', src: tile1895 },
  { name: 'Modernist', years: '1950s–1970s', src: tile1960 },
];
const HOLD = 3600;
const LAY = 1300;
const TURN = 260;

/** A wall laid in one tradition after another, a tile at a time. Tiles also turn over under the pointer. */
function Wall() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReduced();
  const [at, setAt] = useState(0);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const pictures = traditions.map(t => {
      const img = new Image();
      img.src = t.src;
      return img;
    });
    let cols = 0;
    let rows = 0;
    let size = 0;
    let raf = 0;
    let seen = false;
    let current = 0;
    let since = 0;
    type Cell = { from: number; to: number; start: number };
    let cells: Cell[] = [];
    const still = reduced || isStill();

    const paint = (i: number, now: number) => {
      const c = cells[i];
      const k = c.from === c.to ? 1 : clamp((now - c.start) / TURN);
      const img = pictures[k < 0.5 ? c.from : c.to];
      const x = (i % cols) * size;
      const y = Math.floor(i / cols) * size;
      // A tile turning over: it narrows to its edge, then opens as the next one.
      const w = k === 1 ? size : size * Math.abs(1 - 2 * k);
      ctx.fillStyle = '#3b2c20';
      ctx.fillRect(x, y, size, size);
      if (img.complete && img.naturalWidth) ctx.drawImage(img, x + (size - w) / 2, y, Math.max(0, w - 1), size - 1);
      if (k === 1) c.from = c.to;
      return k < 1;
    };
    const draw = (now: number) => {
      raf = 0;
      if (!since) since = now;
      if (!still && now - since > HOLD + LAY) {
        since = now;
        current = (current + 1) % traditions.length;
        cells.forEach(c => {
          c.to = current;
          c.start = now + Math.random() * LAY;
        });
        setAt(current);
      }
      cells.forEach((c, i) => {
        if (c.from !== c.to) paint(i, now);
      });
      if (seen && !still) raf = requestAnimationFrame(draw);
    };
    const all = () => cells.forEach((_, i) => paint(i, performance.now()));
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      if (!width) return;
      rows = width < 640 ? 4 : 4;
      size = Math.ceil((height * dpr) / rows);
      cols = Math.ceil((width * dpr) / size);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      cells = Array.from({ length: cols * rows }, () => ({ from: current, to: current, start: 0 }));
      all();
    };
    pictures.forEach(p => p.addEventListener('load', all));
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !raf && !still) {
        since = 0;
        raf = requestAnimationFrame(draw);
      }
    });
    watch.observe(el);
    let over = -1;
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const i = Math.floor((((e.clientY - box.top) / box.height) * el.height) / size) * cols + Math.floor((((e.clientX - box.left) / box.width) * el.width) / size);
      if (i === over || !cells[i] || still) return;
      over = i;
      cells[i].to = (cells[i].to + 1) % traditions.length;
      cells[i].start = performance.now();
    };
    el.addEventListener('pointermove', onMove);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      watch.disconnect();
      pictures.forEach(p => p.removeEventListener('load', all));
      el.removeEventListener('pointermove', onMove);
    };
  }, [reduced]);
  return (
    <figure>
      <canvas ref={canvas} role="img" aria-label="A wall of Portuguese tiles, relaid in seven traditions from the 1500s to the 1970s" className="block h-[clamp(260px,40vw,600px)] w-full" />
      <figcaption className={`${measure} mt-5 flex items-baseline justify-between gap-6`}>
        <span className={`${styles.newsreader} text-[1rem] md:text-[1.125rem]`}>{traditions[at].name}</span>
        <span className="font-mono text-[11px] text-muted-foreground">{traditions[at].years}</span>
      </figcaption>
    </figure>
  );
}

const layers = [house, tiles, windows, sky, pavement, lamp];

/** One house, pulled apart into the layers it's made of as it comes up the window. */
function House() {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  useCrossing(
    root,
    p => {
      const t = clamp((p - 0.14) / 0.3);
      root.current?.style.setProperty('--apart', String(t * t * (3 - 2 * t)));
    },
    1,
    reduced,
  );
  return (
    <div ref={root} role="img" aria-label="A house in six layers: plaster, tiles, lit windows, sky, pavement and a lamp" className={styles.house}>
      {layers.map((src, i) => (
        <img key={src} src={src} alt="" loading="lazy" style={{ '--i': i } as React.CSSProperties} />
      ))}
    </div>
  );
}

const filmBeats: Beat[] = [
  { at: 0, say: 'It paints its own name' },
  { at: 8, say: 'Tile a house of your own' },
  { at: 20, say: 'Lift a tile off the wall' },
];
const mixerBeats: Beat[] = [
  { at: 0, say: 'Golden hour' },
  { at: 6.68, say: 'Night' },
];

const phones = [
  { src: phoneDesign, alt: 'On a phone: choosing Pombaline tiles for a house at golden hour' },
  { src: phoneTile, alt: 'On a phone: a painted facade tile turned in the hand at night' },
  { src: phoneRain, alt: 'On a phone: rain on the street at blue hour' },
];
const weathers = [
  { src: wideNight, alt: 'The street at ten at night, its windows lit' },
  { src: wideRain, alt: 'The street at blue hour, in the rain' },
];

const H4 = `${serif} text-[2rem] leading-[1.08] tracking-[-0.015em] md:text-[2.75rem]`;

export function Rua({ heading }: { heading: string }) {
  return (
    <div>
      <div className={`${measure} mb-14 grid gap-x-14 gap-y-6 md:mb-20 md:grid-cols-[minmax(0,1fr)_20rem] md:items-end`}>
        <h3 className={heading}>A Lisbon street you can walk</h3>
        <p className="text-[15px] leading-relaxed text-pretty text-muted-foreground">
          Its light and weather follow the real Lisbon.{' '}
          <a href={`${RUA}/k7m4p9r2v5w8x3z6`} className="whitespace-nowrap text-foreground underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:decoration-foreground">
            Walk Rua dos Azulejos ↗
          </a>
        </p>
      </div>
      <Street />
      <div className={`${measure} mt-20 md:mt-32`}>
        <Clip src={film} poster={filmStill} beats={filmBeats} label="Rua dos Azulejos, in use" />
        <ul className="mt-12 grid grid-cols-3 gap-3 sm:gap-6 md:mt-20">
          {phones.map(p => (
            <li key={p.src} className="flex justify-center bg-foreground/[0.05] px-[9%] py-[12%]">
              <img src={p.src} alt={p.alt} loading="lazy" className={`${styles.lift} aspect-[390/844] w-full max-w-[280px] rounded-[clamp(10px,2.6vw,36px)] border-[clamp(2px,0.5vw,7px)] border-black object-cover`} />
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-20 md:mt-32">
        <Wall />
      </div>
      <div className={`${measure} mt-20 md:mt-32`}>
        <h4 className={H4}>Every house comes apart</h4>
        <House />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-6 md:mt-20">
          {weathers.map(w => (
            <li key={w.src}>
              <img src={w.src} alt={w.alt} loading="lazy" className={`${styles.lift} aspect-[16/10] w-full rounded-md border border-foreground/10 object-cover`} />
            </li>
          ))}
        </ul>
      </div>
      <div className={`${measure} mt-20 grid gap-x-14 gap-y-8 md:mt-32 md:grid-cols-[14rem_minmax(0,1fr)]`}>
        <div className="flex flex-col justify-between gap-6">
          <h4 className={H4}>I built a mixer for its sound</h4>
          <a href={`${RUA}/r1aknvcgepcmsxvj`} className="text-[14px] text-muted-foreground transition-colors hover:text-foreground">
            How it was made ↗
          </a>
        </div>
        <Clip src={mixer} poster={mixerStill} beats={mixerBeats} label="The street's sound mixer, playing" />
      </div>
    </div>
  );
}
