import { useEffect, useRef } from 'react';
import { untilSettled } from '../_lib/opening';
import { loadImage } from '../_lib/tiledHouse';
import styles from './StreetApp.module.css';

export interface Stroke {
  /** Where the brush goes, left to right, in the photograph's own pixels. */
  from: number;
  to: number;
  y: number;
  width: number;
  /** In seconds. */
  delay: number;
  duration: number;
}

/** How far the brush's wet edge runs from the first of its bristles to the last, and how soft each one ends. */
const REACH = 90;
const SOFT = 34;
/** How soft the brush's sides are. */
const SIDE = 6;

/**
 * Drawn without the graphics card, which stops to prepare the first time it's asked to draw a new way. These pictures are
 * too small to need it.
 */
const PLAIN: CanvasRenderingContext2DSettings = { willReadFrequently: true };

/** Slow to touch the wall and to leave it, and steady between, as a hand writes. */
const eased = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x) * 0.6 + x * 0.4;
};

/** A brush as wide as its stroke: solid behind, and each row of bristles ending a little before or after the next. */
function brushOf(length: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = length + REACH + SOFT;
  canvas.height = height;
  const ctx = canvas.getContext('2d', PLAIN)!;
  let ends = 0.5;
  for (let y = 0; y < height; y++) {
    ends = Math.min(1, Math.max(0, ends + (Math.random() - 0.5) * 0.34));
    const end = length + ends * REACH;
    const edge = ctx.createLinearGradient(end, 0, end + SOFT, 0);
    edge.addColorStop(0, '#000');
    edge.addColorStop(1, 'transparent');
    ctx.globalAlpha = Math.min(1, (y + 0.5) / SIDE, (height - y - 0.5) / SIDE);
    ctx.fillStyle = edge;
    ctx.fillRect(0, y, end + SOFT, 1);
  }
  return canvas;
}

interface BrushedWordsProps {
  painted: string;
  strokes: Stroke[];
  /** The photograph's width, for a height of 1280. */
  width: number;
  /** The browser is ready, and the first stroke is about to start. */
  onStart?: () => void;
  onPainted: () => void;
}

/**
 * The words, brushed onto a blank wall. Only a small picture of the words is drawn, at the photograph's own size, and
 * the browser enlarges it with the wall: the brush costs the same however close the camera stands.
 */
export function BrushedWords({ painted, strokes, width, onStart, onPainted }: BrushedWordsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const box = {
    left: Math.min(...strokes.map(s => s.from)),
    top: Math.min(...strokes.map(s => s.y - s.width / 2)),
    right: Math.max(...strokes.map(s => s.to)) + SIDE,
    bottom: Math.max(...strokes.map(s => s.y + s.width / 2)),
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: painted once.
  useEffect(() => {
    let frame = 0;
    let live = true;
    void loadImage(painted).then(async photo => {
      const ctx = canvasRef.current?.getContext('2d', PLAIN);
      if (!ctx) return;
      const across = photo.naturalWidth / width;
      const words = await createImageBitmap(photo, box.left * across, box.top * across, (box.right - box.left) * across, (box.bottom - box.top) * across);
      if (!live) return;
      const brushes = strokes.map(s => brushOf(s.to - s.from + SIDE, s.width));
      await untilSettled();
      if (!live) return;
      onStart?.();
      let started = 0;
      const draw = (now: number) => {
        started ||= now;
        const at = (now - started) / 1000;
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        let isDone = true;
        strokes.forEach((s, i) => {
          const along = eased((at - s.delay) / s.duration);
          if (along < 1) isDone = false;
          if (at <= s.delay) return;
          const brush = brushes[i]!;
          const x = s.from - box.left;
          const y = s.y - s.width / 2 - box.top;
          const length = s.to - s.from + SIDE;
          // The brush comes in from the left of its stroke, so only the part that's reached it shows.
          const shown = along * brush.width;
          const wide = Math.min(shown, length);
          ctx.drawImage(brush, brush.width - shown, 0, wide, s.width, x, y, wide, s.width);
        });
        ctx.globalCompositeOperation = 'source-in';
        ctx.drawImage(words, 0, 0, ctx.canvas.width, ctx.canvas.height);
        if (isDone) onPainted();
        else frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    }, onPainted);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={styles.brushedWords}
      width={box.right - box.left}
      height={box.bottom - box.top}
      style={{
        left: `${(box.left / width) * 100}%`,
        top: `${(box.top / 1280) * 100}%`,
        width: `${((box.right - box.left) / width) * 100}%`,
        height: `${((box.bottom - box.top) / 1280) * 100}%`,
      }}
      aria-hidden="true"
    />
  );
}
