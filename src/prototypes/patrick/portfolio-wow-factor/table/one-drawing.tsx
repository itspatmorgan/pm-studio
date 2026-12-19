/** @studio-id zvpbjcdvzw470rhh */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { useDark, useReduced } from '@/systems/website/components/theme-hooks';
import { Cancel01Icon, HugeiconsIcon, RefreshIcon } from '@/systems/website/libraries/icons';
import { serif } from '../_components/book';
import { cells, groups } from '../_components/cells';
import { ThemeToggle } from '../_components/chrome';
import { useDrawing, type Focus } from '../_components/drawing';
import { Out } from '../_components/grid';
import styles from '../_components/wow.module.css';

// One drawing: the portfolio as a single sheet that divides itself. It starts as his name; lines sweep in and cut it into
// everything he's made. Open a part and it grows and divides again, into the moments that mattered in that project, while
// the rest closes up into line. Redraw folds it all back to his name and divides it another way.

const embedded = document.documentElement.dataset.previewSurface === 'embed';

export default function OneDrawing() {
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const still = useReduced() || embedded;
  const [focus, setFocus] = useState<Focus>({});
  // A closing cell keeps its scenes until it has closed, so it never empties on the way. After that they'd only play unseen.
  const [seen, setSeen] = useState<string[]>([]);
  const { view, canvas, redraw, hover } = useDrawing({ focus, dark, still });
  const stops = cells.filter(c => c.info);

  useEffect(() => {
    const t = window.setTimeout(() => setSeen(focus.cell ? [focus.cell] : []), 1000);
    return () => window.clearTimeout(t);
  }, [focus.cell]);
  const open = useCallback((id: string) => {
    setFocus({ cell: id });
    setSeen(s => (s.includes(id) ? s : [...s, id]));
  }, []);
  const again = () => {
    setFocus({});
    redraw();
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const at = stops.findIndex(c => c.id === focus.cell);
      if (e.key === 'Escape') setFocus({});
      else if (e.key === 'ArrowRight') open(stops[(at + 1) % stops.length].id);
      else if (e.key === 'ArrowLeft') open(stops[(Math.max(at, 0) - 1 + stops.length) % stops.length].id);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const on = cells.find(c => c.id === focus.cell);
  return (
    <div ref={root} className={`${styles.paper} flex h-dvh flex-col overflow-hidden bg-background text-foreground`}>
      <main ref={view} className="relative min-h-0 flex-1 overflow-clip" onPointerLeave={() => hover(null)}>
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
        {cells.map(c => {
          const isOpen = c.id === focus.cell;
          return (
            <section key={c.id} data-cell={c.id} data-open={isOpen || undefined} data-project-card="" aria-label={c.name} className={`${styles.cell} group/cell`} onPointerEnter={e => e.pointerType === 'mouse' && hover(c.info ? c.id : null)}>
              {c.name && (
                <header className={styles.strip}>
                  <span className="truncate">{c.name}</span>
                </header>
              )}
              <div inert={!isOpen && !!c.info} className="contents">
                {c.parts.map(p => (
                  <div key={p.id} data-part={p.id} className={`${styles.piece} ${p.rest ? '' : styles.sweepIn}`}>
                    {p.name && <p className={`${styles.partName} ${styles.figure}`}>{p.name}</p>}
                    <div className={`${styles.figure} ${styles.stage} ${p.ground ?? ''}`}>
                      <div data-body="" style={p.size && { width: p.size[0], height: p.size[1] }} className={p.size || p.fluid ? 'absolute top-0 left-0 origin-top-left' : 'size-full'}>
                        {(!p.late || seen.includes(c.id)) && p.show(dark)}
                      </div>
                    </div>
                    {p.href && isOpen && <a href={p.href} aria-label={p.name} className="absolute inset-0 hover:bg-foreground/5" />}
                  </div>
                ))}
                {c.info && (
                  <div data-part="text" className={`${styles.piece} ${styles.sweepIn}`}>
                    <div className={`${styles.figure} ${styles.stage} ${styles.words}`}>
                      <div data-body="" className="flex flex-col justify-between gap-4 p-4 md:p-6">
                        <div>
                          <h2 className={`${serif} text-[1.5rem] leading-[1.08] tracking-[-0.015em] md:text-[2rem]`}>{c.info.title}</h2>
                          <p className="mt-2 text-[14px] leading-snug text-pretty text-muted-foreground md:mt-3 md:text-[15px] md:leading-relaxed">{c.info.says}</p>
                        </div>
                        {c.info.go && (
                          <a href={c.info.go.href} {...(c.info.go.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-flex items-center gap-1.5 self-start rounded-full bg-foreground px-5 py-2 text-[14px] text-background transition-opacity hover:opacity-85">
                            {c.info.go.label}
                            {c.info.go.out && <Out />}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {c.info && !isOpen && <button type="button" aria-label={`Open ${c.name}`} onClick={() => open(c.id)} className="absolute inset-0 cursor-pointer" />}
              {isOpen && (
                <button type="button" aria-label="Close" onClick={() => setFocus({})} className="absolute top-0 right-0 flex h-[var(--strip)] cursor-pointer items-center px-2 text-muted-foreground transition-colors hover:text-foreground">
                  <HugeiconsIcon icon={Cancel01Icon} size={16} />
                </button>
              )}
            </section>
          );
        })}
      </main>
      <footer className="flex h-12 shrink-0 items-center justify-between gap-6 px-4 pb-1 text-[13px] text-muted-foreground md:px-5 md:text-[14px]">
        <button type="button" onClick={() => setFocus({})} aria-label="See the whole drawing" className="flex cursor-pointer items-center gap-3 max-md:hidden">
          <Logo className="size-7 text-foreground" />
        </button>
        <nav aria-label="Parts of the drawing" className="flex items-center gap-5 md:gap-7">
          {groups.map(g => (
            <button key={g.id} type="button" aria-current={focus.group === g.id || on?.group === g.id ? 'true' : undefined} onClick={() => (g.id === 'studio' ? open('studio') : setFocus(focus.group === g.id ? {} : { group: g.id }))} className="cursor-pointer transition-colors hover:text-foreground aria-[current]:text-foreground">
              {g.name}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button type="button" onClick={again} className="flex cursor-pointer items-center gap-2 transition-colors hover:text-foreground">
            <HugeiconsIcon icon={RefreshIcon} size={16} />
            Redraw
          </button>
          <ThemeToggle className="size-8 max-md:hidden" />
        </div>
      </footer>
    </div>
  );
}
