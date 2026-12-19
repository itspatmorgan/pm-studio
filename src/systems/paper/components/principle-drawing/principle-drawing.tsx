import { useEffect, useRef, useState, type PointerEvent as Move } from 'react';
import { useReduced } from '../theme-hooks';
import { drawings } from './drawings';

// The fifty principles as an illustrated guide. Every one has a drawing that shows the idea happening, and the visitor has hold
// of it: along the drawing is from before to after. All fifty on one sheet come first, which is a thing to explore by itself.

/** One drawing, at a moment from 0 to 1. */
export function PrincipleSheet({ i, t, className = '' }: { i: number; t: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={`block ${className}`} fill="none" aria-hidden="true">
      {drawings[i](t).map(([d, weight = 1, opacity], k) =>
        d && (opacity ?? 1) > 0.01 ? weight === 'fill' ? <path key={k} d={d} fill="currentColor" opacity={opacity} /> : <path key={k} d={d} stroke="currentColor" strokeWidth={weight} strokeLinejoin="round" opacity={opacity} /> : null,
      )}
    </svg>
  );
}

/** A drawing that draws itself as it's come to, and is then the visitor's to run along. */
export function PrincipleDrawing({ i, className = '', ruled = false }: { i: number; className?: string; /** The line along its foot that fills as it's drawn. Not for a drawing in a box. */ ruled?: boolean }) {
  const still = useReduced();
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const taken = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (still) {
      const now = requestAnimationFrame(() => setT(1));
      return () => cancelAnimationFrame(now);
    }
    let raf = 0;
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        watch.disconnect();
        const from = performance.now();
        const run = (now: number) => {
          if (taken.current) return;
          const k = Math.min(1, (now - from) / 2200);
          setT(1 - (1 - k) ** 2);
          if (k < 1) raf = requestAnimationFrame(run);
        };
        raf = requestAnimationFrame(run);
      },
      { threshold: 0.35 },
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [still]);
  const along = (e: Move) => {
    const box = e.currentTarget.getBoundingClientRect();
    taken.current = true;
    setT(Math.max(0, Math.min(1, (e.clientX - box.left - box.width * 0.06) / (box.width * 0.88))));
  };
  return (
    <div ref={ref} onPointerMove={along} onPointerDown={along} className={`relative touch-pan-y ${className}`}>
      <PrincipleSheet i={i} t={t} className="w-full text-(--pen)" />
      {ruled && <i aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full bg-foreground/15" />}
      {ruled && <i aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-(--pen)" style={{ transform: `scaleX(${t})` }} />}
    </div>
  );
}

