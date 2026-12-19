import { useEffect, useRef, useState } from 'react';
import { random } from '../divide';
import day from '../../hosted-media/rua/street-day.webp';
import golden from '../../hosted-media/rua/street-golden.webp';
import dusk from '../../hosted-media/rua/street-dusk.webp';
import night from '../../hosted-media/rua/street-night.webp';
import tile1500 from '../../hosted-media/rua/tile-1500.jpg';
import tile1640 from '../../hosted-media/rua/tile-1640.jpg';
import tile1700 from '../../hosted-media/rua/tile-1700.jpg';
import tile1755 from '../../hosted-media/rua/tile-1755.jpg';
import tile1880 from '../../hosted-media/rua/tile-1880.jpg';
import tile1895 from '../../hosted-media/rua/tile-1895.jpg';
import tile1960 from '../../hosted-media/rua/tile-1960.jpg';
import { clamp, useCanvas } from './draw';
import { Line } from './pen';
import styles from './living.module.css';

/** A question, as the things it goes through. The line is what connects them. */
export function Query({ production, reach }: { production: boolean; reach: boolean }) {
  const steps = [
    { name: 'DataStore', on: true },
    { name: 'AccessPolicy', on: reach },
    { name: 'AccessRole', on: reach },
  ];
  return (
    <figure role="img" aria-label={`Find data stores${production ? ' in production' : ''}${reach ? ', the policies that allow access to them, and the roles those are assigned to' : ''}`}>
      <div className="relative flex h-[150px] items-center justify-between">
        <Line back pull={60} className="inset-x-0 top-1/2" />
        {steps.map((s, i) => (
          <div key={s.name} data-on={s.on || undefined} className={styles.node} style={{ transitionDelay: `${i * 90}ms` }}>
            <span>{s.name}</span>
          </div>
        ))}
      </div>
      <pre className={styles.code}>
        <span>
          <b>FIND</b> DataStore
        </span>
        <span data-off={!production || undefined}>
          <b>WITH</b> tag.pltfm_env = “production”
        </span>
        <span data-off={!reach || undefined}>
          {'  '}
          <b>THAT ALLOWS</b> AccessPolicy
        </span>
        <span data-off={!reach || undefined}>
          {'    '}
          <b>THAT ASSIGNED</b> AccessRole
        </span>
      </pre>
    </figure>
  );
}

/** Sample visitors to a website, by requests a minute. The ones that aren't people are far over the rest. */
export const traffic = (() => {
  const r = random(5);
  const bots = [3, 4, 11, 12, 13, 19];
  return Array.from({ length: 24 }, (_, i) => (bots.includes(i) ? 88 + r() * 86 : 8 + r() * 34));
})();

/** Visitors by how fast they ask. The line is the limit, so it stays where it is and the visitors are measured against it. */
export function Limit({ limit, block }: { limit: number; block: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = useRef({ limit, cut: block ? 1 : 0 });
  useCanvas(canvas, ({ ctx, w, h, ink, still }) => {
    const s = shown.current;
    const go = still ? 1 : 0.16;
    s.limit += (limit - s.limit) * go;
    s.cut += ((block ? 1 : 0) - s.cut) * go;
    const line = h * 0.5;
    const gap = w / traffic.length;
    const wide = Math.max(4, gap - 5);
    ctx.fillStyle = ctx.strokeStyle = ink;
    traffic.forEach((v, i) => {
      const tall = Math.min(h - 6, (v / s.limit) * (h - line - 2));
      const x = Math.round(i * gap + (gap - wide) / 2);
      const over = Math.max(0, tall - (h - line));
      ctx.globalAlpha = over ? 1 : 0.42;
      const under = tall - over;
      ctx.strokeRect(x + 0.5, h - under + 0.5, wide - 1, under - 1);
      if (!over) return;
      // Over the limit: solid while it's getting through, an empty outline once it's blocked.
      ctx.globalAlpha = 1 - s.cut * 0.86;
      ctx.fillRect(x, line - over, wide, over);
      ctx.globalAlpha = s.cut;
      ctx.setLineDash([2, 3]);
      ctx.strokeRect(x + 0.5, line - over + 0.5, wide - 1, over);
      ctx.setLineDash([]);
    });
    ctx.globalAlpha = 1;
    return Math.abs(limit - s.limit) > 0.1 || Math.abs((block ? 1 : 0) - s.cut) > 0.005;
  });
  const over = traffic.filter(v => v > limit).length;
  return (
    <figure role="img" aria-label={`24 sample visitors, ${over} of them over the limit${block ? ' and blocked' : ''}`}>
      <div className="relative h-[150px] max-lg:mt-8">
        <canvas ref={canvas} data-figure="limit" className="absolute inset-0 size-full" aria-hidden="true" />
        <Line back pull={90} className="inset-x-0 top-1/2" />
      </div>
      <p className="mt-6 text-[14px] text-muted-foreground">
        {over} of 24 sample visitors {block ? 'blocked' : 'flagged'}
      </p>
    </figure>
  );
}

/** The hour in Lisbon, as a number from 0 to 24. */
export function useLisbon() {
  const read = () => {
    const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' }).split(':').map(Number);
    return h + m / 60;
  };
  const [hour, setHour] = useState(read);
  useEffect(() => {
    const t = window.setInterval(() => setHour(read()), 20000);
    return () => window.clearInterval(t);
  }, []);
  return hour;
}

const rise = (h: number, a: number, b: number) => clamp((h - a) / (b - a));
/** How much of each light there is at an hour. Each is laid over the one before. */
export function lightAt(h: number) {
  const gold = Math.max(rise(h, 6.2, 7) * (1 - rise(h, 8, 9.2)), rise(h, 16.6, 18) * (1 - rise(h, 19.4, 20)));
  const blue = Math.max(rise(h, 5, 5.8) * (1 - rise(h, 6.2, 7.2)), rise(h, 18.9, 19.7) * (1 - rise(h, 23, 24)));
  const dark = Math.max(1 - rise(h, 4.8, 6), rise(h, 20, 21.4));
  return { gold, blue, dark };
}
export const skyAt = (h: number) => {
  const l = lightAt(h);
  return l.dark > 0.5 ? 'the lamps are on' : l.blue > 0.5 ? 'the sky turns blue' : l.gold > 0.5 ? 'the light turns gold' : 'the sun is up';
};
export const tiles = [
  { year: 1500, src: tile1500 },
  { year: 1640, src: tile1640 },
  { year: 1700, src: tile1700 },
  { year: 1755, src: tile1755 },
  { year: 1880, src: tile1880 },
  { year: 1895, src: tile1895 },
  { year: 1960, src: tile1960 },
];

export function Street({ hour, tile }: { hour: number; tile: number }) {
  const l = lightAt(hour);
  return (
    <figure role="img" aria-label={`A street in Lisbon at ${clock(hour)}: ${skyAt(hour)}`}>
      <div className={styles.street}>
        <div className={styles.length}>
          {[
            [day, 1],
            [golden, l.gold],
            [dusk, l.blue],
            [night, l.dark],
          ].map(([src, o]) => (
            <img key={src as string} src={src as string} alt="" style={{ opacity: o as number }} />
          ))}
          <div data-pen="roofs" data-pull="70" className="absolute inset-0 hidden lg:block" />
        </div>
      </div>
      <div className={styles.band} aria-hidden="true">
        {tiles.map((t, i) => (
          <div key={t.year} data-on={i === tile || undefined} style={{ backgroundImage: `url("${t.src}")` }} />
        ))}
      </div>
    </figure>
  );
}
export const clock = (h: number) => `${Math.floor(h) % 24}:${String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0')}`;
