/** @studio-id t3yrrjty8g53mc7j */
import { useEffect, useState, type CSSProperties } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon } from '@/systems/website/libraries/icons';
import { serif } from '../_components/book';
import { useCamera } from '../_components/camera';
import { ThemeToggle } from '../_components/chrome';
import { hero } from '../_components/content';
import { link, Out } from '../_components/grid';
import { groups, parts, tables, type Place } from '../_components/table';
import styles from '../_components/wow.module.css';

// The drafting table: the portfolio as an app rather than a page. Everything he's made is knolled on one table that fits
// the screen, so there's nothing to scroll: you see all of it, pick something, and the table comes closer, as a map
// does. The title block along the bottom says what you're looking at and where it goes, and steps through the parts.

const around = (places: Place[]) => {
  const x = Math.min(...places.map(p => p.x));
  const y = Math.min(...places.map(p => p.y));
  return { x, y, w: Math.max(...places.map(p => p.x + p.w)) - x, h: Math.max(...places.map(p => p.y + p.h)) - y };
};

/** A tall window gets the tall table, whatever its size. */
const tall = () => window.innerWidth < 720 || window.innerWidth < window.innerHeight * 0.9;

export default function DraftingTable() {
  const [narrow, setNarrow] = useState(tall);
  useEffect(() => {
    const size = () => setNarrow(tall());
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, []);
  // The two tables are laid out differently, so each is its own camera.
  return <Table key={String(narrow)} narrow={narrow} />;
}

function Table({ narrow }: { narrow: boolean }) {
  const table = narrow ? tables.phone : tables.desk;
  const reduced = useReduced();
  const [at, setAt] = useState<string | null>(null);
  const [arrive] = useState(() => document.documentElement.dataset.previewSurface !== 'embed');
  const laid = parts.filter(p => table.places[p.id]);
  const part = laid.find(p => p.id === at);
  const group = groups.find(g => g.id === at);
  const near = part ? [part.id] : group ? group.parts : null;
  const camera = useCamera({ world: table, margin: narrow ? 16 : 56, reduced, onLook: setAt, spots: laid.filter(p => p.info).map(p => ({ id: p.id, ...table.places[p.id] })) });

  const look = (id: string | null) => {
    setAt(id);
    const p = laid.find(q => q.id === id);
    const g = groups.find(q => q.id === id);
    if (p) camera.frame(table.places[p.id], (2.2 * (narrow ? (p.narrow ?? p.native) : p.native)) / table.places[p.id].w);
    else if (g) camera.frame(around(g.parts.map(q => table.places[q]).filter(Boolean)));
    else camera.home();
  };

  const stops = laid.filter(p => p.info);
  const index = stops.findIndex(p => p.id === (part?.id ?? group?.parts[0]));
  const step = (by: number) => look(stops[index < 0 ? (by > 0 ? 0 : stops.length - 1) : (index + by + stops.length) % stops.length].id);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') look(null);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const info = part?.info ?? group;
  return (
    <div className={`${styles.paper} flex h-dvh flex-col overflow-hidden bg-background text-foreground select-none`}>
      <main ref={camera.view} onClick={() => look(null)} className="relative min-h-0 flex-1 cursor-grab touch-none overflow-clip active:cursor-grabbing">
        <h1 className="sr-only">Patrick Morgan, a staff product designer {hero.headlineTail}</h1>
        <div ref={camera.table} className="absolute top-0 left-0 origin-top-left" style={{ width: table.w, height: table.h, '--z': 1 } as CSSProperties}>
          <div aria-hidden="true" className={`${styles.ground} absolute`} />
          {laid.map((p, i) => {
            const { x, y, w, h } = table.places[p.id];
            const native = narrow ? (p.narrow ?? p.native) : p.native;
            const closer = !near || near.includes(p.id);
            const open = part?.id === p.id;
            return (
              <section
                key={p.id}
                aria-label={p.tag ?? p.id}
                data-project-card={p.info ? '' : undefined}
                className={`absolute transition-opacity duration-500 ${closer ? '' : 'opacity-35 hover:opacity-70'}`}
                style={{ left: x, top: y, width: w, height: h }}
              >
                {p.tag && <p className={`${styles.tag} whitespace-nowrap text-[12px] leading-4 text-muted-foreground transition-opacity duration-300 ${open ? 'opacity-0' : ''}`}><span className={`${styles.clear} bg-background`}>{p.tag}</span></p>}
                <div
                  className={`size-full ${arrive && !reduced ? styles.arrive : ''}`}
                  style={{ '--turn': `${[-3, 2, -1.5, 4, -2, 2.5][i % 6]}deg`, '--dx': `${[10, -12, 8, -7][i % 4]}px`, '--dy': `${[12, 8, -9][i % 3]}px`, '--after': `${120 + i * 45}ms` } as CSSProperties}
                >
                  <div className={`relative size-full bg-background ${p.bare ? styles.clear : `${styles.frame} overflow-hidden`}`}>
                    <div inert={!open && !!p.info} className="absolute top-0 left-0 origin-top-left" style={{ width: native, height: (h * native) / w, transform: `scale(${w / native})` }} onClick={e => open && e.stopPropagation()}>
                      {p.show(narrow, open)}
                    </div>
                  </div>
                </div>
                {p.info && !open && (
                  <button
                    type="button"
                    aria-label={`Look closer: ${p.info.title}`}
                    onClick={e => {
                      e.stopPropagation();
                      look(p.id);
                    }}
                    // Up close the next part is out of view, so moving to it with the keyboard brings it in.
                    onFocus={e => at && e.currentTarget.matches(':focus-visible') && look(p.id)}
                    className="absolute inset-0 cursor-zoom-in outline-offset-4"
                  />
                )}
              </section>
            );
          })}
        </div>
      </main>

      {/* The title block, as an architect's drawing has: whose it is, what this is, and the sheet number. */}
      <footer className="relative z-10 flex shrink-0 border-t border-foreground/20 bg-background max-lg:flex-col lg:h-[76px]">
        <button type="button" onClick={() => look(null)} aria-label="See the whole table" className="flex cursor-pointer items-center gap-3 border-foreground/20 px-6 text-[14px] whitespace-nowrap max-lg:hidden lg:border-r">
          <Logo className="size-8" />
          <span className="max-xl:hidden">Patrick Morgan</span>
        </button>
        <div aria-live="polite" className="flex min-w-0 flex-1 items-center justify-between gap-6 px-4 max-lg:h-[92px] max-lg:flex-none lg:px-6">
          {info ? (
            <>
              <div className="min-w-0">
                <h2 className={`${serif} truncate text-[1.25rem] leading-tight`}>{info.title}</h2>
                <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground lg:text-[14px]">{info.says}</p>
              </div>
              {info.go && (
                <a href={info.go.href} {...(info.go.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[13px] text-background transition-opacity hover:opacity-85 lg:px-5 lg:text-[14px]">
                  {info.go.label}
                  {info.go.out && <Out />}
                </a>
              )}
            </>
          ) : (
            <p className={`${serif} text-[1.0625rem] leading-snug text-muted-foreground italic lg:text-[1.25rem]`}>My work, laid out on one table. Pick anything to look closer.</p>
          )}
        </div>
        <div className="flex items-center border-foreground/20 max-lg:h-[52px] max-lg:justify-between max-lg:border-t max-lg:pl-4">
          <nav aria-label="Parts of the table" className="flex items-center gap-5 text-[13px] text-muted-foreground lg:gap-6 lg:border-l lg:border-foreground/20 lg:px-6 lg:text-[14px] lg:self-stretch">
            {groups.map(g => {
              const on = group?.id === g.id || (part && g.parts.includes(part.id));
              return (
                <button key={g.id} type="button" aria-current={on ? 'true' : undefined} onClick={() => look(g.parts.length > 1 ? g.id : g.parts[0])} className="cursor-pointer transition-colors hover:text-foreground aria-[current]:text-foreground">
                  {g.name}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-1 border-foreground/20 px-2 lg:self-stretch lg:border-l lg:px-4">
            <button type="button" onClick={() => step(-1)} aria-label="Previous part" className="cursor-pointer p-2 text-muted-foreground transition-colors hover:text-foreground">
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
            </button>
            <button type="button" onClick={() => look(null)} className={`${link} cursor-pointer px-0.5 text-[13px] ${info ? '' : 'invisible'}`} aria-label="See the whole table">
              All
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next part" className="cursor-pointer p-2 text-muted-foreground transition-colors hover:text-foreground">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </button>
            <ThemeToggle className="size-8 max-lg:hidden" />
          </div>
        </div>
      </footer>
    </div>
  );
}
