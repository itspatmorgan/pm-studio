import { useEffect, useRef } from 'react';
import { serif } from '../book';

/** What a thing on the table is, said right beside the pointer, so there's one place to look. From the keyboard it sits under the thing. */
export function Hint({ says, by }: { says: string | null; by: () => DOMRect | undefined }) {
  const ref = useRef<HTMLDivElement>(null);
  const at = useRef<{ x: number; y: number } | null>(null);
  const where = useRef(by);
  useEffect(() => {
    where.current = by;
  });
  const put = () => {
    const el = ref.current;
    if (!el) return;
    const box = where.current();
    const { x, y } = at.current ?? { x: box?.left ?? 0, y: box?.bottom ?? 0 };
    const left = x + 18 + el.offsetWidth > window.innerWidth - 12 ? x - el.offsetWidth - 14 : x + 18;
    const top = y + 20 + el.offsetHeight > window.innerHeight - 12 ? y - el.offsetHeight - 14 : y + 20;
    el.style.transform = `translate(${Math.max(12, left)}px, ${top}px)`;
  };
  useEffect(() => {
    const move = (e: PointerEvent) => {
      at.current = { x: e.clientX, y: e.clientY };
      put();
    };
    const key = () => void (at.current = null);
    window.addEventListener('pointermove', move);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('keydown', key);
    };
  }, []);
  useEffect(put, [says]);
  return (
    <div ref={ref} role="status" className={`${serif} pointer-events-none fixed top-0 left-0 z-20 w-max max-w-[16rem] border border-foreground/25 bg-background px-3.5 py-2.5 text-[17px] leading-[1.25] text-foreground shadow-[0_10px_28px_-12px_rgb(0_0_0/0.4)] transition-opacity duration-150 ${says ? '' : 'opacity-0'}`}>
      {says}
    </div>
  );
}
