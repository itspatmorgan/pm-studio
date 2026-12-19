/** @studio-id v7m2k9xq4t8rw3hb */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { HugeiconsIcon, PlayIcon } from '@/systems/website/libraries/icons';
import { serif } from './_components/book';
import { ThemeToggle } from './_components/chrome';
import { Press } from './_components/living/words';
import living from './_components/living/living.module.css';
import { films } from './_components/stage/films';
import type { Knobs } from './_components/stage/knobs';
import { desk, groups, pieces, type Place } from './_components/stage/pieces';
import { List } from './_components/stage/list';
import { Player } from './_components/stage/player';
import { Thing, type Nudge } from './_components/stage/thing';

// The drafting table, with a stage behind every piece. The table is the whole picture and never asks for anything: you see
// what he makes, and pick something. It opens to fill the screen and plays, start to finish, with the parts worth touching
// there to be touched. Until then the desk is a place to play: anything on it can be picked up and moved, some things do
// something when you run along them, and the bar will straighten it all again. One bar runs along the bottom throughout. On the table it names what you point at; on a stage it's the
// player, and what it says is the story.

/** A desk needs room around it. A phone, or a tablet held upright, gets a list of the same things instead. */
const tall = () => window.innerWidth < 720 || window.innerWidth < window.innerHeight * 0.9;
const filmOf = (id: string) => films.find(f => f.id === id) ?? films[0];

type Open = { id: string; from: Place | null; take: number; at?: number; to?: Partial<Knobs> };

export default function StagedTable() {
  const reduced = useReduced();
  const [narrow, setNarrow] = useState(tall);
  const [arrive] = useState(() => document.documentElement.dataset.previewSurface !== 'embed');
  const [over, setOver] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [tour, setTour] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [nudges, setNudges] = useState<Record<string, Nudge>>({});
  const [fit, setFit] = useState({ z: 0, x: 0, y: 0 });
  const room = useRef<HTMLElement>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  useLayoutEffect(() => {
    const el = room.current ?? document.documentElement;
    const size = () => {
      setNarrow(tall());
      const { w, h } = desk;
      const z = Math.min(el.clientWidth / w, el.clientHeight / h);
      setFit({ z, x: (el.clientWidth - w * z) / 2, y: (el.clientHeight - h * z) / 2 });
    };
    const watch = new ResizeObserver(size);
    watch.observe(el);
    size();
    return () => watch.disconnect();
  }, [narrow]);

  /** Where a film's piece is on the screen. */
  const whereIs = useCallback(
    (film: string): Place | null => {
      const it = narrow && buttons.current[film]?.getBoundingClientRect();
      if (it) return { x: it.x, y: it.y, w: it.width, h: it.height };
      const p = desk.places[film];
      const by = nudges[film] ?? { x: 0, y: 0 };
      return p ? { x: fit.x + (p.x + by.x) * fit.z, y: fit.y + (p.y + by.y) * fit.z, w: p.w * fit.z, h: p.h * fit.z } : null;
    },
    [fit, narrow, nudges],
  );
  const watch = useCallback((film: string, all = false) => {
    setTour(all);
    setOver(null);
    setNote(null);
    setGroup(null);
    setOpen(o => ({ id: film, from: o ? null : whereIs(film), take: (o?.take ?? 0) + 1 }));
  }, [whereIs]);
  const after = open ? films[(films.findIndex(f => f.id === open.id) + 1) % films.length] : films[0];
  const onNext = useCallback(() => {
    setOpen(o => (o ? { id: films[(films.findIndex(f => f.id === o.id) + 1) % films.length].id, from: null, take: o.take + 1 } : o));
  }, []);
  const onVisit = useCallback((id: string, at?: number, to?: Partial<Knobs>) => {
    setTour(false);
    setOpen(o => ({ id, at, to, from: null, take: (o?.take ?? 0) + 1 }));
  }, []);
  const onClose = useCallback(() => {
    setOpen(null);
    setLeaving(false);
    setTour(false);
  }, []);
  // Back on the table, the keyboard is where it was: on the thing that was just watched.
  const watched = useRef<string | null>(null);
  useEffect(() => {
    if (!open && watched.current) buttons.current[watched.current]?.focus({ preventScroll: true });
    watched.current = open?.id ?? null;
  }, [open]);
  const onLeave = useCallback(() => setLeaving(true), []);
  const home = useCallback(() => (open ? whereIs(open.id) : null), [open, whereIs]);

  // Pinching in on something goes into it.
  const latest = useRef({ over, watch });
  useEffect(() => {
    latest.current = { over, watch };
  });
  useEffect(() => {
    const el = room.current;
    if (!el) return;
    let near = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      near = Math.max(0, near - e.deltaY);
      const film = pieces.find(p => p.id === latest.current.over)?.film;
      if (near < 30 || !film) return;
      near = 0;
      latest.current.watch(film);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, [narrow]);

  const pointed = pieces.find(p => p.id === over)?.film;
  const named = pointed ? filmOf(pointed) : null;
  const set = groups.find(g => g.id === group);
  const lit = set?.pieces ?? null;
  const says = named ?? set;
  const moved = Object.keys(nudges).length > 0;
  const place = open && fit.z ? desk.places[open.id] : null;

  return (
    <div className="relative h-[100dvh] overflow-hidden bg-background text-foreground" style={{ '--bar': narrow ? '176px' : '112px' } as CSSProperties}>
      {narrow ? (
        <List onOpen={watch} hidden={!!open} button={(id, el) => void (buttons.current[id] = el)} />
      ) : (
      <main ref={room} inert={!!open} className="absolute inset-x-0 top-0 overflow-hidden" style={{ bottom: 'var(--bar)' }}>
        <div
          className="absolute top-0 left-0"
          style={{
            width: desk.w,
            height: desk.h,
            visibility: fit.z ? undefined : 'hidden',
            transformOrigin: place ? `${fit.x + (place.x + place.w / 2) * fit.z}px ${fit.y + (place.y + place.h / 2) * fit.z}px` : undefined,
            // The table comes a little closer as something is picked up from it.
            scale: open && !leaving && !reduced ? '1.12' : '1',
            transition: reduced ? 'none' : 'scale 640ms cubic-bezier(0.5, 0, 0.1, 1)',
          }}
        >
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: desk.w, height: desk.h, transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.z})`, '--z': fit.z } as CSSProperties}>
            {pieces.map((p, i) => {
              const at = desk.places[p.id];
              return (
                at && (
                  <Thing
                    key={p.id}
                    piece={p}
                    name={p.film && filmOf(p.film).name}
                    i={i}
                    at={at}
                    z={fit.z}
                    on={!open && over !== null && (over === p.id || (!!p.film && pointed === p.film))}
                    dim={!!lit && !lit.includes(p.id)}
                    arrive={arrive && !reduced}
                    nudge={nudges[p.id]}
                    button={el => void (buttons.current[p.id] = el)}
                    onOver={setOver}
                    onNote={setNote}
                    onNudge={by => setNudges(n => ({ ...n, [p.id]: by }))}
                    onOpen={() => p.film && watch(p.film)}
                  />
                )
              );
            })}
          </div>
        </div>
      </main>
      )}

      {open ? (
        <div className={`${living.book} !static`}>
          <Player key={`${open.id}-${open.take}`} film={filmOf(open.id)} next={after} from={open.from} home={home} tour={tour} phone={narrow} onLeave={onLeave} onClose={onClose} onNext={onNext} onVisit={onVisit} at={open.at} to={open.to} />
        </div>
      ) : narrow ? null : (
        <footer className="absolute inset-x-0 bottom-0 z-10 flex border-t border-foreground/20 bg-background" style={{ height: 'var(--bar)' }}>
          <div className={`${living.book} !static flex min-w-0 flex-1 items-center gap-5 px-4 lg:px-7`}>
            <Logo className="size-9 shrink-0" />
            <p className={`${serif} text-[1.125rem] leading-[1.3] text-pretty xl:text-[1.5rem]`}>
              {says ? (
                <>
                  {says.name}
                  <span className="block text-[0.9375rem] text-muted-foreground xl:text-[1.1875rem]">{(named && note) || says.says}</span>
                </>
              ) : moved ? (
                <>
                  Make yourself at home.
                  <span className="block text-[0.9375rem] text-muted-foreground xl:text-[1.1875rem]">
                    <Press onClick={() => setNudges({})}>Straighten it up</Press> when you’re done.
                  </span>
                </>
              ) : (
                <>
                  I design AI products, and I build.
                  <span className="block text-[0.9375rem] text-muted-foreground xl:text-[1.1875rem]">Pick anything up, or press it and it plays.</span>
                </>
              )}
            </p>
          </div>
          <div className="flex items-stretch">
            <nav aria-label="On the table" className="flex items-center gap-4 px-4 text-[13px] text-muted-foreground xl:gap-7 xl:px-7 xl:text-[14px]">
              {groups.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => watch(g.pieces[0])}
                    onPointerEnter={e => e.pointerType === 'mouse' && setGroup(g.id)}
                    onPointerLeave={() => setGroup(null)}
                    onFocus={e => e.currentTarget.matches(':focus-visible') && setGroup(g.id)}
                    onBlur={() => setGroup(null)}
                    className="cursor-pointer whitespace-nowrap transition-colors hover:text-foreground"
                  >
                    {g.name}
                  </button>
              ))}
            </nav>
            <div className="flex items-center border-foreground/20 px-3 lg:border-l">
              <ThemeToggle className="size-9" />
            </div>
            <button type="button" onClick={() => watch(films[0].id, true)} className="flex shrink-0 cursor-pointer items-center justify-between gap-3 border-l border-foreground/20 px-4 text-[14px] whitespace-nowrap transition-colors hover:bg-foreground hover:text-background lg:w-[168px] lg:px-6">
              Play it all
              <HugeiconsIcon icon={PlayIcon} size={18} />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}
