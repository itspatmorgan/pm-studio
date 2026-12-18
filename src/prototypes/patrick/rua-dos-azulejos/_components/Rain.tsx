// Rain, drawn in the browser over the street as it is: nothing about a house is generated again for it. The rain falls on
// a canvas in front of everything; each house stands in its own reflection on the wet ground (Puddle).
import { type ReactNode, useEffect, useRef } from 'react';
import type { SunPreset } from '../_data/eras';
import styles from './StreetApp.module.css';

/** The rain's color in each light, as r, g, b, and how much of it shows. */
const RAIN_COLOR: Record<SunPreset['id'], [string, number]> = {
  day: ['226, 233, 243', 1],
  golden: ['238, 230, 220', 1],
  dusk: ['184, 198, 228', 0.85],
  night: ['176, 186, 206', 0.6],
};

/** Far, middle and near: the nearer, the longer, faster, wider and fewer. Lengths and speeds in street heights. */
const LAYERS = [
  { share: 0.5, length: [0.012, 0.02], speed: [0.9, 1.1], width: 0.8, alpha: 0.28 },
  { share: 0.38, length: [0.022, 0.036], speed: [1.35, 1.6], width: 1.1, alpha: 0.38 },
  { share: 0.12, length: [0.05, 0.08], speed: [2.1, 2.5], width: 1.7, alpha: 0.26 },
] as const;

interface Drop {
  x: number;
  y: number;
  length: number;
  speed: number;
  layer: number;
  /** Where it lands, as a share of the height: on the ground for most, past the bottom for the nearest. */
  lands: number;
}

interface Splash {
  x: number;
  y: number;
  age: number;
  size: number;
}

const between = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low);

/**
 * Rain falling in front of the street. `groundAt` says where the street meets the pavement, as a share of the canvas's
 * height, so the drops that land splash there and below. With reduced motion asked for, nothing falls: the street is
 * only wet.
 */
export function RainFall({ light, groundAt, className }: { light: SunPreset['id']; groundAt: () => number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightRef = useRef(light);
  lightRef.current = light;
  const groundRef = useRef(groundAt);
  groundRef.current = groundAt;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let width = 0;
    let height = 0;
    let ground = 0.93;
    let drops: Drop[] = [];
    const splashes: Splash[] = [];
    // A phone draws a little under its full resolution: rain is soft anyway, and its GPU is the street's.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);

    const newDrop = (y?: number): Drop => {
      const pick = Math.random();
      const layer = pick < LAYERS[0].share ? 0 : pick < LAYERS[0].share + LAYERS[1].share ? 1 : 2;
      const spec = LAYERS[layer];
      const length = between(spec.length) * height;
      return {
        // Wider than the window, since the wind carries them sideways.
        x: Math.random() * width * 1.2 - width * 0.1,
        y: y ?? -length - Math.random() * height * 0.2,
        length,
        speed: between(spec.speed) * height,
        layer,
        lands: layer === 2 ? 1.2 : ground + Math.random() * (1 - ground) * (layer === 0 ? 0.35 : 1),
      };
    };

    const measureGround = () => {
      ground = Math.min(0.98, Math.max(0.5, groundRef.current()));
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      measureGround();
      const count = Math.round(Math.min(520, Math.max(120, (width * height) / 3600)));
      drops = Array.from({ length: count }, () => newDrop(Math.random() * height));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let last = performance.now();
    let frame = 0;
    let measured = last;
    const draw = (now: number) => {
      // The street can move under the rain without the canvas changing size (the opening shot, a phone turned), so
      // where it meets the ground is asked again now and then.
      if (now - measured > 500) {
        measured = now;
        measureGround();
      }
      // Set every frame: a canvas the browser has to give back loses it.
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      // Back from another tab, it carries on rather than catching up.
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // The wind comes and goes.
      const wind = 0.14 + 0.07 * Math.sin(now / 3100) + 0.03 * Math.sin(now / 1170);
      const [rgb, strength] = RAIN_COLOR[lightRef.current];
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      for (let layer = 0; layer < LAYERS.length; layer++) {
        const spec = LAYERS[layer];
        ctx.beginPath();
        for (const drop of drops) {
          if (drop.layer !== layer) continue;
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - drop.length * wind, drop.y - drop.length);
        }
        ctx.strokeStyle = `rgba(${rgb}, ${spec.alpha * strength})`;
        ctx.lineWidth = spec.width;
        ctx.stroke();
      }

      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i]!;
        const step = drop.speed * dt;
        drop.y += step;
        drop.x += step * wind;
        if (drop.y >= drop.lands * height) {
          if (drop.layer < 2 && splashes.length < 90) {
            splashes.push({ x: drop.x, y: drop.lands * height, age: 0, size: drop.layer === 0 ? 2.2 : 3.6 });
          }
          drops[i] = newDrop();
        }
      }

      // Each splash a ring that widens and goes, flattened by the angle the ground is seen at.
      ctx.lineWidth = 0.8;
      for (let i = splashes.length - 1; i >= 0; i--) {
        const splash = splashes[i]!;
        splash.age += dt;
        const t = splash.age / 0.28;
        if (t >= 1) {
          splashes.splice(i, 1);
          continue;
        }
        const radius = splash.size * (0.4 + t * 1.6);
        ctx.beginPath();
        ctx.ellipse(splash.x, splash.y, radius, radius * 0.32, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb}, ${0.42 * (1 - t) * strength})`;
        ctx.stroke();
      }

      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={`${styles.rainFall} ${className ?? ''}`} aria-hidden="true" />;
}

/**
 * A house's reflection in the wet ground in front of it: the house again, upside down about the line where it meets the
 * pavement, softened and broken by the stones. `children` is the house as its slot draws it, in its frame.
 */
export function Puddle({ children }: { children: ReactNode }) {
  return (
    <div className={styles.puddle} aria-hidden="true">
      <div className={styles.puddleMirror}>{children}</div>
    </div>
  );
}
