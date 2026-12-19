import { useCallback, useRef, type RefObject } from 'react';

// The page's one small idea: a pixel marks where you are. It sits under a word and steps along it as that part goes by,
// a square at a time, then hops to the next word. The nav, the clips and the street's light all use it.

const SIZE = 6;

/** Returns a setter that puts the pixel under `target`, `through` of the way along it (0 to 1). */
export function usePixel(row: RefObject<HTMLElement | null>) {
  const pixel = useRef<HTMLSpanElement>(null);
  const place = useCallback(
    (target: HTMLElement | null | undefined, through: number) => {
      const dot = pixel.current;
      const box = row.current?.getBoundingClientRect();
      if (!dot || !box || !target) return;
      const word = target.getBoundingClientRect();
      if (!word.width) {
        dot.style.opacity = '0';
        return;
      }
      // A canvas preview scales the page down, so measure against the row's own size.
      const scale = box.width / (row.current?.offsetWidth || box.width) || 1;
      const room = Math.max(0, word.width / scale - SIZE);
      const along = Math.round((Math.max(0, Math.min(1, through)) * room) / SIZE) * SIZE;
      const x = (word.left - box.left) / scale + Math.min(room, along);
      const y = (word.bottom - box.top) / scale;
      dot.style.opacity = '1';
      dot.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    },
    [row],
  );
  return { pixel, place };
}

export function Pixel({ ref, className = '' }: { ref: RefObject<HTMLSpanElement | null>; className?: string }) {
  return <span ref={ref} aria-hidden="true" className={`pointer-events-none absolute top-0 left-0 size-[6px] rounded-[1px] bg-foreground opacity-0 transition-transform duration-300 ease-[steps(6,end)] motion-reduce:transition-none ${className}`} />;
}
