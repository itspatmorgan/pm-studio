import { useEffect, useRef } from 'react';
import type { HouseChoice } from '../_data/houseChoice';
import { TiledWall, tilesOf } from '../_lib/tiledHouse';

interface TiledHouseProps {
  choice: HouseChoice;
  className: string;
}

/** The tiles on the empty house, laid again whenever the design changes. It goes over the house's photo. */
export function TiledHouse({ choice, className }: TiledHouseProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wallRef = useRef<TiledWall | null>(null);

  useEffect(() => {
    const wall = new TiledWall(canvasRef.current!);
    wallRef.current = wall;
    return () => wall.stop();
  }, []);

  const { styleIds, subject, drawing, colors } = choice;
  const design = JSON.stringify([styleIds, subject, subject === 'own' ? drawing : null, colors]);
  const choiceRef = useRef(choice);
  choiceRef.current = choice;
  // biome-ignore lint/correctness/useExhaustiveDependencies: `design` is everything in the choice that shows.
  useEffect(() => {
    let current = true;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    tilesOf(choiceRef.current)
      .then(async tiles => {
        if (current) await wallRef.current?.lay(tiles, still);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [design]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}
