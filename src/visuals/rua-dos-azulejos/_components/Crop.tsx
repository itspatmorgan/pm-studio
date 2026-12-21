import type { CSSProperties } from 'react';

/** Part of the street, filling the card. The street's pictures are 3800 by 1260: `x`, `y` and `width` are in their pixels. */
export function Crop({ src, x, y, width, style }: { src: string; x: number; y: number; width: number; style?: CSSProperties }) {
  const scale = 1200 / width;
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className="absolute top-0 left-0 h-[1260px] w-[3800px] max-w-none origin-top-left"
      style={{ transform: `scale(${scale}) translate(${-x}px, ${-y}px)`, ...style }}
    />
  );
}
