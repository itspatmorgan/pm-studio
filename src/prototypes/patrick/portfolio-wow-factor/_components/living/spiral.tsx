import { useEffect, useRef, useState } from 'react';
import { useDark } from '@/systems/website/components/theme-hooks';
import { readTones, type Tones } from '../portrait';
import { clamp, ease, embedded, useCanvas } from './draw';
import portrait from '../../assets/about/portrait.jpg';
import styles from './living.module.css';

// His portrait as one line, wound out from the middle: where the photo is dark the line is heavy, and where it's light the
// line is fine. Claude Mellan engraved a face this way in 1649. The more turns, the closer it looks.

export const TURNS = 58;
// The part of the photo the circle takes in: his head and shoulders.
const [CX, CY, REACH] = [177, 188, 172];
const WEIGHTS = 16;

export function Spiral({ turns, again, onTurns }: { turns: number | null; again: number; onTurns: (n: number) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tones, setTones] = useState<Tones | null>(null);
  const dark = useDark(root);
  const began = useRef(0);
  const told = useRef(0);
  const wound = useRef(again);

  useEffect(() => {
    let live = true;
    const img = new Image();
    img.onload = () => live && setTones(readTones(img));
    img.src = portrait;
    return () => {
      live = false;
    };
  }, []);

  useCanvas(canvas, ({ ctx, w, ink, now, still }) => {
    if (!tones) return false;
    // Asked again, it winds itself up from the start.
    if (wound.current !== again) {
      wound.current = again;
      began.current = now - 250;
    }
    began.current ||= now;
    // It opens as a few loose turns and winds itself up, unless the reader has already taken hold of the number.
    const t = still || turns !== null ? 1 : clamp((now - began.current - 250) / 3600);
    // A canvas preview is small, and fine turns shimmer when they're scaled down, so it's drawn with fewer.
    const n = turns ?? (embedded ? 30 : 3 + (TURNS - 3) * ease(t));
    const R = w / 2 - 2;
    const pitch = R / n;
    const paths = Array.from({ length: WEIGHTS }, () => new Path2D());
    const most = Math.PI * 2 * n;
    let [px, py] = [R + 2, R + 2];
    for (let a = 0.4; a < most; ) {
      const r = (R * a) / most;
      const x = R + 2 + r * Math.cos(a - most + Math.PI / 2);
      const y = R + 2 + r * Math.sin(a - most + Math.PI / 2);
      const sx = Math.round(CX + ((x - R - 2) / R) * REACH);
      const sy = Math.round(CY + ((y - R - 2) / R) * REACH);
      let heavy = 0;
      if (sx >= 0 && sy >= 0 && sx < tones.w && sy < tones.h) {
        const l = tones.tone[sy * tones.w + sx];
        const part = 1 - tones.wall[sy * tones.w + sx];
        heavy = part * (dark ? 0.2 + 0.76 * clamp((l - 0.06) / 0.76) ** 1.5 : clamp((0.86 - l) / 0.78) ** 1.1);
      }
      const p = paths[Math.round(clamp(heavy) * (WEIGHTS - 1))];
      p.moveTo(px, py);
      p.lineTo(x, y);
      [px, py] = [x, y];
      a += Math.min(0.25, 1.7 / Math.max(2, r));
    }
    ctx.strokeStyle = ink;
    ctx.lineCap = pitch > 8 ? 'round' : 'butt';
    const full = Math.min(pitch * 0.86, 9);
    paths.forEach((p, i) => {
      ctx.lineWidth = Math.max(0.55, (i / (WEIGHTS - 1)) * full);
      ctx.stroke(p);
    });
    if (turns === null && Math.round(n) !== told.current) onTurns((told.current = Math.round(n)));
    return t < 1;
  });

  return (
    <div ref={root} data-pen="start" data-pull="420" className={styles.spiral}>
      <canvas ref={canvas} data-figure="portrait" role="img" aria-label="Patrick Morgan, drawn with a single spiral line" className="block size-full" />
    </div>
  );
}
