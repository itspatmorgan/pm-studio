import { useEffect, useRef, useState, type PointerEvent as Move } from 'react';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { serif } from '../book';
import { link, Out } from '../grid';
import { drawings } from './drawings';
import { principles, sections } from './principles';

// The fifty principles as an illustrated guide. Every one has a drawing that shows the idea happening, and the visitor has hold
// of it: along the drawing is from before to after. All fifty on one sheet come first, which is a thing to explore by itself.

/** One drawing, at a moment from 0 to 1. */
export function Sheet({ i, t, className = '' }: { i: number; t: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 90" className={`block ${className}`} fill="none" aria-hidden="true">
      {drawings[i](t).map(([d, weight = 1, opacity], k) =>
        d && (opacity ?? 1) > 0.01 ? weight === 'fill' ? <path key={k} d={d} fill="currentColor" opacity={opacity} /> : <path key={k} d={d} stroke="currentColor" strokeWidth={weight} strokeLinejoin="round" opacity={opacity} /> : null,
      )}
    </svg>
  );
}

/** A drawing that draws itself as it's come to, and is then the visitor's to run along. */
export function Plate({ i, className = '' }: { i: number; className?: string }) {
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
      <Sheet i={i} t={t} className="w-full" />
      <i aria-hidden="true" className="absolute bottom-0 left-0 h-px w-full bg-foreground/15" />
      <i aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] w-full origin-left bg-foreground" style={{ transform: `scaleX(${t})` }} />
    </div>
  );
}

function Entry({ i, wide }: { i: number; wide?: boolean }) {
  const p = principles[i];
  const words = (
    <>
      <p className="text-[14px] text-muted-foreground tabular-nums">{i + 1}</p>
      <h4 className={`${serif} mt-2 tracking-[-0.02em] text-balance ${wide ? 'text-[2.25rem] leading-[1.02] font-[380] lg:text-[clamp(2.75rem,4.4vw,4rem)]' : 'text-[1.625rem] leading-[1.08]'}`}>{p.title}</h4>
      <p className={`${serif} mt-3 leading-[1.45] text-pretty text-muted-foreground ${wide ? 'max-w-[34ch] text-[1.25rem] lg:mt-5' : 'max-w-[38ch] text-[1.125rem]'}`}>{p.text}</p>
      {p.href && (
        <a href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Where I first wrote about “${p.title}”`} className={`${link} mt-3 inline-flex items-center gap-1 text-[14px] !text-muted-foreground hover:!text-foreground`}>
          The essay <Out size={12} />
        </a>
      )}
    </>
  );
  if (!wide)
    return (
      <li id={`p-${i + 1}`} className="scroll-mt-16">
        <Plate i={i} />
        <div className="mt-5">{words}</div>
      </li>
    );
  return (
    <li id={`p-${i + 1}`} className="grid scroll-mt-16 items-center gap-x-16 gap-y-6 sm:col-span-2 lg:col-span-3 lg:grid-cols-12">
      <Plate i={i} className="lg:col-span-7" />
      <div className="lg:col-span-5">{words}</div>
    </li>
  );
}

const starts = sections.map((_, s) => sections.slice(0, s).reduce((n, x) => n + x.items.length, 0));

export function GuidePage({ still, phone }: { still: boolean; phone: boolean }) {
  const [at, setAt] = useState(10);
  const [across, setAcross] = useState(0.72);
  const go = (i: number) => document.getElementById(`p-${i + 1}`)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: phone ? 'start' : 'center' });
  return (
    <article className="mx-auto max-w-[1320px] px-5 lg:px-12">
      <section className="flex flex-col justify-center gap-8 pt-8 pb-10 lg:min-h-[calc(100dvh-52px)] lg:gap-10 lg:py-8">
        <header className="grid items-end gap-x-14 gap-y-5 lg:grid-cols-12">
          <h2 className={`${serif} text-[2.5rem] leading-[0.98] font-[380] tracking-[-0.03em] text-balance lg:col-span-7 lg:text-[clamp(2.75rem,min(5.4vw,8dvh),5rem)]`}>50 principles for making things nobody’s made</h2>
          <div className="lg:col-span-5">
            <p className="text-[14px] text-muted-foreground tabular-nums">{at + 1}</p>
            <p className={`${serif} mt-1 text-[1.625rem] leading-[1.08] tracking-[-0.015em] text-balance lg:text-[2rem]`}>{principles[at].title}</p>
          </div>
        </header>
        <ol className="grid grid-cols-5 gap-x-2 gap-y-3 lg:grid-cols-10 lg:gap-x-4 lg:gap-y-5">
          {principles.map((p, i) => (
            <li key={p.title}>
              <button
                type="button"
                aria-label={`${i + 1}. ${p.title}`}
                onClick={() => go(i)}
                onFocus={() => setAt(i)}
                onPointerMove={e => {
                  if (e.pointerType !== 'mouse') return;
                  const box = e.currentTarget.getBoundingClientRect();
                  setAt(i);
                  setAcross(Math.max(0, Math.min(1, (e.clientX - box.left) / box.width)));
                }}
                className={`block w-full cursor-pointer border p-1 transition-[background-color,color,border-color] duration-150 ${at === i ? 'border-foreground bg-foreground text-background' : 'border-foreground/20'}`}
              >
                <Sheet i={i} t={at === i ? across : 0.85} className="w-full" />
              </button>
            </li>
          ))}
        </ol>
      </section>
      {sections.map((s, n) => {
        const first = starts[n];
        // What's left over once the rows of three are full gets a row to itself, so none is left hanging.
        const rest = s.items.length - 1;
        const spare = rest % 3;
        return (
          <section key={s.name} className="border-t border-foreground/25 pt-5 pb-20 lg:pb-32">
            <h3 className="flex items-baseline justify-between gap-6 text-[15px]">
              <span>{s.name}</span>
              <span className="text-muted-foreground tabular-nums">
                {first + 1} to {first + s.items.length}
              </span>
            </h3>
            <ol className="mt-10 grid gap-x-12 gap-y-16 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3 lg:gap-y-24">
              {s.items.map((p, k) => (
                <Entry key={p.title} i={first + k} wide={k === 0 || k > rest - spare} />
              ))}
            </ol>
          </section>
        );
      })}
    </article>
  );
}
