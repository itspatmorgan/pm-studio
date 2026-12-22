// A design's own tiles, four together, as they'd meet on the wall.
import { useEffect, useRef } from 'react';
import type { HouseChoice } from '../_data/houseChoice';
import { tilesOf } from '../_lib/tiledHouse';

const TILE = 72;

export function DesignPicture({ choice, className }: { choice: HouseChoice; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let isShown = true;
    tilesOf(choice).then(
      tiles => {
        const ctx = canvasRef.current?.getContext('2d');
        if (!isShown || !ctx) return;
        for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const)
          ctx.drawImage(tiles[(x + y) % tiles.length]!, x * TILE, y * TILE, TILE, TILE);
      },
      () => {},
    );
    return () => {
      isShown = false;
    };
  }, [choice]);
  return <canvas ref={canvasRef} width={TILE * 2} height={TILE * 2} className={className} aria-hidden="true" />;
}
