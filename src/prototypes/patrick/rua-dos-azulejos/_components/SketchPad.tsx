import { useEffect, useRef } from 'react';
import styles from './HouseMaker.module.css';

const SIZE = 280;
const CLAY = '#f4efe2';

interface SketchPadProps {
  /** The drawing so far, as a data URL, or null for a blank tile. */
  drawing: string | null;
  onDraw: (drawing: string) => void;
  onStroke: () => void;
}

/** A blank tile to draw on. Every stroke repeats around the center, as patterns on tiles do. */
export function SketchPad({ drawing, onDraw, onStroke }: SketchPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const firstDrawing = useRef(drawing);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = CLAY;
    ctx.fillRect(0, 0, SIZE, SIZE);
    if (!firstDrawing.current) return;
    const image = new Image();
    image.onload = () => ctx.drawImage(image, 0, 0);
    image.src = firstDrawing.current;
  }, []);

  const pointOf = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * SIZE,
      y: ((event.clientY - box.top) / box.height) * SIZE,
    };
  };

  const strokeTo = (to: { x: number; y: number }) => {
    const ctx = canvasRef.current?.getContext('2d');
    const from = lastRef.current;
    if (!ctx || !from) return;
    ctx.strokeStyle = '#1f4e9e';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let turn = 0; turn < 4; turn++) {
      ctx.save();
      ctx.translate(SIZE / 2, SIZE / 2);
      ctx.rotate((turn * Math.PI) / 2);
      ctx.beginPath();
      ctx.moveTo(from.x - SIZE / 2, from.y - SIZE / 2);
      ctx.lineTo(to.x - SIZE / 2 + 0.1, to.y - SIZE / 2);
      ctx.stroke();
      ctx.restore();
    }
    lastRef.current = to;
    onStroke();
  };

  const finish = () => {
    if (!lastRef.current) return;
    lastRef.current = null;
    onDraw(canvasRef.current!.toDataURL('image/png'));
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
        lastRef.current = pointOf(event);
        strokeTo(lastRef.current);
      }}
      onPointerMove={event => lastRef.current && strokeTo(pointOf(event))}
      onPointerUp={finish}
      onPointerCancel={finish}
    />
  );
}
