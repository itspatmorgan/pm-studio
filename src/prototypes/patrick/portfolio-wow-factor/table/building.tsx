/** @studio-id nrbh842rr8j57995 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Logo } from '@/systems/website/components/logo';
import { useReduced } from '@/systems/website/components/theme-hooks';
import { ArrowLeft01Icon, ArrowRight01Icon, HugeiconsIcon, Moon02Icon, Sun03Icon } from '@/systems/website/libraries/icons';
import { serif } from '../_components/book';
import { createBuilding, sunAt, type Look } from '../_components/building';
import { hero } from '../_components/content';
import { Out } from '../_components/grid';
import { rooms } from '../_components/plan';
import styles from '../_components/wow.module.css';

// The building: the subdivision drawing was a floor plan all along. It opens flat, then its lines rise into walls and it's a
// place, with a room for everything he's made. The sun is where it is for whoever is visiting, and casts real shadows; drag
// the hour and the day goes by. Every room is seen square on, and neighbors are a walk through a door.

const embedded = document.documentElement.dataset.previewSurface === 'embed';
const clock = () => (embedded ? 10.2 : new Date().getHours() + new Date().getMinutes() / 60);
const told = (h: number) => `${Math.floor(h)}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
const menu = [
  { name: 'Work', room: 'sublime-agents' },
  { name: 'Studio', room: 'studio' },
  { name: 'Projects', room: 'rua' },
  { name: 'Writing', room: 'writing' },
];
const rowOf = (id?: string) => {
  const z = rooms.find(r => r.id === id)?.z;
  return z === -15 ? 'Work' : id === 'studio' ? 'Studio' : id === 'writing' ? 'Writing' : id && id !== 'court' ? 'Projects' : '';
};

export default function Building() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const building = useRef<ReturnType<typeof createBuilding>>(null);
  const still = useReduced() || embedded;
  const [look, setLook] = useState<Look>({});
  const [hour, setHour] = useState(clock);
  const [own, setOwn] = useState(false);
  const [arrived, setArrived] = useState(still);
  const [over, setOver] = useState<string>();
  const [flat, setFlat] = useState(false);
  const night = sunAt(hour).day < 0.5;
  const at = useRef({ look, hour });
  useEffect(() => {
    at.current = { look, hour };
  });

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const b = createBuilding(el, {
      still,
      onArrive: () => setArrived(true),
      onFrame: (project, settled) => {
        // The rooms' names float over them, only from outside.
        for (const tag of tags.current?.children ?? []) {
          const r = rooms.find(q => q.id === (tag as HTMLElement).dataset.room)!;
          // On a phone, a few move along so they don't meet.
          const along = el.clientWidth < 720 ? ({ rua: 3.5, 'design-studio': -2.5 }[r.id] ?? 0) : 0;
          const p = project(r.x + r.w / 2 + along, 0, r.z + r.d * 0.7);
          (tag as HTMLElement).style.transform = p ? `translate(${p[0]}px, ${p[1]}px) translate(-50%, -50%)` : 'translate(-999px, 0)';
        }
        tags.current?.toggleAttribute('data-settled', settled);
      },
    });
    if (!b) return setFlat(true);
    building.current = b;
    if (still) setArrived(true);
    b.at(at.current.hour, true);
    if (at.current.look.room) b.go(at.current.look);
    const size = new ResizeObserver(() => b.size());
    size.observe(el);
    return () => {
      size.disconnect();
      b.stop();
      building.current = null;
    };
  }, [still]);

  // After dark, the page around the building is dark too.
  useEffect(() => {
    const el = root.current?.closest<HTMLElement>('[data-color-mode]');
    if (!el) return;
    const before = el.dataset.colorMode;
    el.dataset.colorMode = night ? 'dark' : 'light';
    return () => void (el.dataset.colorMode = before);
  }, [night]);

  // Until someone moves the sun, it keeps time.
  useEffect(() => {
    if (own || embedded) return;
    const t = window.setInterval(() => setHour(clock()), 30000);
    return () => window.clearInterval(t);
  }, [own]);
  useEffect(() => building.current?.at(hour), [hour]);

  const go = useCallback((next: Look) => {
    setLook(next);
    setOver(undefined);
    building.current?.hover();
    building.current?.go(next);
  }, []);
  const index = rooms.findIndex(r => r.id === look.room);
  const step = (by: number) => go({ room: rooms[index < 0 ? (by > 0 ? 0 : rooms.length - 1) : (index + by + rooms.length) % rooms.length].id });

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === 'Escape') go(look.piece === undefined ? {} : { room: look.room });
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const held = useRef<{ x: number; moved: number } | null>(null);
  const spot = (e: React.PointerEvent | React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };
  const room = rooms.find(r => r.id === look.room);
  const piece = room && look.piece !== undefined ? room.hung[look.piece] : undefined;
  const named = piece ?? (room && over !== undefined ? room.hung[Number(over)] : undefined);
  const way = piece?.href ? { label: 'Read', href: piece.href, out: false } : room?.info.go;
  const on = rowOf(look.room);

  return (
    <div ref={root} className="flex h-dvh flex-col overflow-hidden bg-background text-foreground select-none">
      <main className="relative min-h-0 flex-1 overflow-clip">
        <canvas
          key={String(still)}
          ref={canvas}
          aria-hidden="true"
          className={`absolute inset-0 size-full touch-none ${over !== undefined ? 'cursor-pointer' : room ? '' : 'cursor-grab'}`}
          onPointerDown={e => {
            held.current = { x: e.clientX, moved: 0 };
            building.current?.skip();
          }}
          onPointerMove={e => {
            const h = held.current;
            if (h) {
              h.moved += Math.abs(e.clientX - h.x);
              if (h.moved > 5) building.current?.turn(e.clientX - h.x);
              h.x = e.clientX;
              return;
            }
            if (e.pointerType !== 'mouse' || !arrived) return;
            const [x, y] = spot(e);
            building.current?.point(x, y);
            const found = building.current?.pick(x, y);
            setOver(look.room ? (found?.piece === undefined ? undefined : String(found.piece)) : found?.room);
            if (!look.room) building.current?.hover(found?.room);
          }}
          onPointerUp={e => {
            const h = held.current;
            held.current = null;
            if (!h || h.moved > 5 || !arrived) return;
            const found = building.current?.pick(...spot(e));
            if (!look.room) found?.room && go(found);
            else if (found?.piece !== undefined && found.piece !== look.piece) go(found);
            else if (look.piece !== undefined) go({ room: look.room });
          }}
          onPointerCancel={() => void (held.current = null)}
          onPointerLeave={() => {
            held.current = null;
            setOver(undefined);
            building.current?.hover();
          }}
        />
        <div className={`pointer-events-none absolute top-6 left-6 transition-opacity duration-700 md:top-9 md:left-11 ${room || !arrived ? 'opacity-0' : ''}`}>
          <h1 className={`${serif} -ml-[0.03em] text-[40px] leading-[0.9] font-[380] tracking-[-0.025em] whitespace-nowrap md:text-[60px]`}>Patrick Morgan</h1>
          <p className={`${serif} mt-3 text-[17px] leading-none text-muted-foreground italic md:mt-4 md:text-[21px]`}>A staff product designer {hero.headlineTail}</p>
        </div>
        <div ref={tags} className={`${styles.roomNames} ${arrived && !room ? '' : styles.away}`}>
          {rooms.map(r => (
            <button key={r.id} type="button" data-room={r.id} data-on={over === r.id || undefined} tabIndex={room ? -1 : 0} onClick={() => go({ room: r.id })} onPointerEnter={() => (setOver(r.id), building.current?.hover(r.id))} onFocus={() => building.current?.hover(r.id)}>
              {r.name}
            </button>
          ))}
        </div>
        {/* What's on the walls, for a keyboard or a screen reader. */}
        {room && (
          <ul className="sr-only">
            {room.hung.map((h, i) => h.name && h.src && <li key={i}><button type="button" onClick={() => go({ room: room.id, piece: i })}>{h.name}</button></li>)}
          </ul>
        )}
        {flat && (
          <ul className="absolute inset-0 flex flex-col justify-end gap-2 p-11">
            {rooms.map(r => (
              <li key={r.id}>{r.info.go ? <a href={r.info.go.href}>{r.name}</a> : r.name}</li>
            ))}
          </ul>
        )}
        {/* The day, to drag. */}
        <label className={`absolute right-4 bottom-4 flex h-10 items-center gap-3 rounded-full bg-background/85 pr-4 pl-3 text-[13px] text-muted-foreground transition-opacity duration-700 md:right-6 md:bottom-5 ${arrived ? '' : 'opacity-0'}`}>
          <HugeiconsIcon icon={night ? Moon02Icon : Sun03Icon} size={17} />
          <input type="range" min={6} max={22} step={0.05} value={Math.max(6, Math.min(22, hour < 5 ? 22 : hour))} aria-label="Time of day" aria-valuetext={told(hour)} onChange={e => (setOwn(true), setHour(Number(e.target.value)))} className={styles.hours} />
          <span className="w-9 text-right tabular-nums">{told(hour)}</span>
        </label>
      </main>

      <footer className="relative z-10 flex shrink-0 border-t border-foreground/20 bg-background max-lg:flex-col lg:h-[76px]">
        <button type="button" onClick={() => go({})} aria-label="See the whole building" className="flex cursor-pointer items-center border-foreground/20 px-6 max-lg:hidden lg:border-r">
          <Logo className="size-8" />
        </button>
        <div aria-live="polite" className="flex min-w-0 flex-1 items-center justify-between gap-6 px-4 max-lg:h-[92px] max-lg:flex-none lg:px-6">
          {room ? (
            <>
              <div className="min-w-0">
                <h2 className={`${serif} truncate text-[1.25rem] leading-tight`}>{named?.name ?? room.info.title}</h2>
                <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground lg:text-[14px]">{named?.name && named.name !== room.info.title ? room.info.title : room.info.says}</p>
              </div>
              {way && (
                <a href={way.href} {...(way.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[13px] text-background transition-opacity hover:opacity-85 lg:px-5 lg:text-[14px]">
                  {way.label}
                  {way.out && <Out />}
                </a>
              )}
            </>
          ) : (
            <p className={`${serif} text-[1.0625rem] leading-snug text-muted-foreground italic lg:text-[1.25rem]`}>A room for everything I’ve made. Step into any of them.</p>
          )}
        </div>
        <div className="flex items-center border-foreground/20 max-lg:h-[52px] max-lg:justify-between max-lg:border-t max-lg:pl-4">
          <nav aria-label="Rooms" className="flex items-center gap-5 text-[13px] text-muted-foreground lg:gap-6 lg:self-stretch lg:border-l lg:border-foreground/20 lg:px-6 lg:text-[14px]">
            {menu.map(m => (
              <button key={m.name} type="button" aria-current={on === m.name ? 'true' : undefined} onClick={() => go({ room: m.room })} className="cursor-pointer transition-colors hover:text-foreground aria-[current]:text-foreground">
                {m.name}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-1 border-foreground/20 px-2 lg:self-stretch lg:border-l lg:px-4">
            <button type="button" onClick={() => step(-1)} aria-label="Previous room" className="cursor-pointer p-2 text-muted-foreground transition-colors hover:text-foreground">
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
            </button>
            <button type="button" onClick={() => go({})} aria-label="See the whole building" className={`cursor-pointer px-0.5 text-[13px] underline decoration-foreground/30 underline-offset-4 ${room ? '' : 'invisible'}`}>
              All
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next room" className="cursor-pointer p-2 text-muted-foreground transition-colors hover:text-foreground">
              <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
