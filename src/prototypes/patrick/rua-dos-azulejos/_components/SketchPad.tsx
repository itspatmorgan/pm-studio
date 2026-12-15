import { useEffect, useRef } from 'react';
import { drawingCanvas, encodePoint, GRID, hasRoom, type Point, strokeAround } from '../_data/drawing';
import styles from './HouseMaker.module.css';

const SIZE = 432;

interface SketchPadProps {
  /** The drawing so far (_data/drawing.ts), or null for a blank tile. */
  drawing: string | null;
  onDraw: (drawing: string) => void;
  onStroke: () => void;
}

/** A blank tile to draw on. Every stroke repeats around the center, as patterns on tiles do. */
export function SketchPad({ drawing, onDraw, onStroke }: SketchPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastRef = useRef<Point | null>(null);
  const strokesRef = useRef(drawing ?? '');

  useEffect(() => {
    canvasRef.current?.getContext('2d')?.drawImage(drawingCanvas(strokesRef.current, SIZE), 0, 0);
  }, []);

  const pointOf = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
    const box = event.currentTarget.getBoundingClientRect();
    const on = (at: number) => Math.max(0, Math.min(GRID - 1, Math.round(at * GRID - 0.5)));
    return { x: on((event.clientX - box.left) / box.width), y: on((event.clientY - box.top) / box.height) };
  };

  const strokeTo = (to: Point) => {
    const ctx = canvasRef.current?.getContext('2d');
    const from = lastRef.current;
    if (!ctx || !hasRoom(strokesRef.current)) return;
    if (from && Math.hypot(to.x - from.x, to.y - from.y) < 1.5) return;
    strokeAround(ctx, SIZE, [from ?? to, to], '#1f4e9e');
    strokesRef.current += encodePoint(to);
    lastRef.current = to;
    onStroke();
  };

  const finish = () => {
    if (!lastRef.current) return;
    lastRef.current = null;
    if (!strokesRef.current.endsWith('.')) strokesRef.current += '.';
    onDraw(strokesRef.current);
  };

  return (
    <canvas
      ref={canvasRef}
      width={SIZE}
      height={SIZE}
      className={styles.pad}
      aria-label="Drawing tile"
      onPointerDown={event => {
        event.currentTarget.setPointerCapture(event.pointerId);
        strokeTo(pointOf(event));
      }}
      onPointerMove={event => lastRef.current && strokeTo(pointOf(event))}
      onPointerUp={finish}
      onPointerCancel={finish}
    />
  );
}
