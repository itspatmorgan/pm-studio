// Featured: the board of the work the studio leads with, across the front page. Every tile is live: a visual's selected
// version, or a prototype's own file, which can be used in its peek. The board is laid out in justified rows: each tile grows by its format's aspect ratio, so a row's tiles
// share one height exactly, whatever their shapes. Each tile's name sits in its corner; resting on a tile lights it and
// lets the rest step back slightly, and opening it grows the peek out of the tile.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowLeft02Icon, ArrowRight01Icon, ArrowRight02Icon, Cancel01Icon, PencilEdit02Icon, StarOffIcon } from '@hugeicons/core-free-icons';
import {
  Button,
  buttonVariants,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  Dialog,
  DialogPopup,
  DialogPortal,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#studio/components';
import { useManifest, useMe, type ArtifactContext, type Manifest } from '#studio/data';
import { cn } from '#studio/runtime';
import { Go, Live, LiveFile, data, sizeOf, useFileOrigins, useNear, useOrigins, useSize, useStable } from './shared.tsx';
import { featuredDefaults, featuredFileDefaults, featuredId, type FeaturedItem } from './featured.ts';
import type { Visual } from './visuals.ts';
import { canFeature, changeFeatured } from './feature.ts';
import { PeekEditor } from './PeekEditor.tsx';

// What a tile shows: a visual at its format, or a prototype's file at the size its entry gives. `id` names it to the board.
type Tile = { feature: FeaturedItem; id: string; size: { width: number; height: number }; visual?: Visual };

// The tile's work, drawn live.
function Work({ tile, origin, ...box }: { tile: Tile; origin?: ArtifactContext; width: number; height: number; still?: boolean; interactive?: boolean }) {
  return tile.visual ? <Live visual={tile.visual} origin={origin} {...box} /> : <LiveFile size={tile.size} origin={origin} label={tile.feature.title} {...box} />;
}
// The board's motion, for the animations run in script: an emphasized curve, and durations by what moves
// (quick for feedback, moderate for fades, slow for an element travelling, slower for entrances), matching the duration classes on its tiles.
const MOTION = { ease: 'cubic-bezier(0.2, 0.8, 0.2, 1)', quick: 150, moderate: 250, slow: 450, slower: 700 } as const;
type Pace = Exclude<keyof typeof MOTION, 'ease'>;
const motionOf = () => ({ ease: MOTION.ease, ms: (pace: Pace) => MOTION[pace] });
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// How long a peek waits for its live view to draw before showing it anyway.
const DRAW_WAIT = 800;
// A tile's corner radius in pixels (rounded-2xl), which the peek keeps as it grows from and returns to a tile.
const TILE_RADIUS = 18;
// The longest the board waits, hidden, for its pictures before its tiles rise in anyway.
const ENTRANCE_WAIT = 600;

// Resolves once the live view inside `el` has drawn (its frame shows the visual), or after DRAW_WAIT, so a peek never
// moves or fades in a blank frame, and never waits long.
function whenDrawn(el: () => HTMLElement | null, signal: { cancelled: boolean }) {
  return new Promise<void>(resolve => {
    const started = Date.now();
    const check = () => {
      if (signal.cancelled) return;
      const frame = el()?.querySelector('iframe');
      let drawn = false;
      try {
        drawn = Boolean(frame?.contentDocument?.querySelector('[data-visual-format], [data-preview-state="ready"]'));
      } catch {
        drawn = true; // a preview served from elsewhere can't be looked into; show it
      }
      if (drawn || Date.now() - started > DRAW_WAIT) requestAnimationFrame(() => resolve());
      else setTimeout(check, 30);
    };
    check();
  });
}

// The board's rows: the featured tiles in order, split where the rows come out most even. A row's width is the sum of
// its tiles' shapes (width over height), so a row near ROW_SHAPE holds a wide tile and a narrow one, or two or three
// cards, at a comfortable height. The number of rows follows from the tiles, and the split that keeps every row closest
// to the same shape wins (a small linear partition), so no tile is left alone on a last row and nothing is set by hand.
const ROW_SHAPE = 3.6;
const shapeOf = (tile: Tile) => {
  const { width, height } = tile.size;
  return width / height;
};
function rowsOf(tiles: Tile[]) {
  const items = tiles.map((tile, index) => ({ tile, index }));
  if (items.length < 2) return items.length ? [items] : [];
  const shapes = tiles.map(shapeOf);
  const total = shapes.reduce((a, b) => a + b, 0);
  const count = Math.min(items.length, Math.max(1, Math.round(total / ROW_SHAPE)));
  const target = total / count;
  const sum = (from: number, to: number) => shapes.slice(from, to).reduce((a, b) => a + b, 0);
  // best[k][i]: the least cost of the first i tiles in k rows, and where its last row starts.
  const best: { cost: number; from: number }[][] = Array.from({ length: count + 1 }, () =>
    Array.from({ length: items.length + 1 }, () => ({ cost: Infinity, from: 0 })),
  );
  best[0]![0] = { cost: 0, from: 0 };
  for (let k = 1; k <= count; k++)
    for (let i = 1; i <= items.length; i++)
      for (let j = k - 1; j < i; j++) {
        const cost = best[k - 1]![j]!.cost + (sum(j, i) - target) ** 2;
        if (cost < best[k]![i]!.cost) best[k]![i] = { cost, from: j };
      }
  const rows: { tile: Tile; index: number }[][] = [];
  for (let k = count, i = items.length; k > 0; k--) {
    const from = best[k]![i]!.from;
    rows.unshift(items.slice(from, i));
    i = from;
  }
  return rows;
}

function Tile({
  tile,
  origin,
  dimmed,
  paused,
  lifted,
  onHover,
  onOpen,
  tileRef,
  menu,
}: {
  tile: Tile;
  origin?: ArtifactContext;
  dimmed: boolean;
  paused: boolean;
  /** Its peek is open: the picture is out of its slot, so the slot is empty until it lands back. */
  lifted: boolean;
  onHover: (on: boolean) => void;
  onOpen: (from: DOMRect) => void;
  tileRef: (el: HTMLButtonElement | null) => void;
  /** Its right-click menu, for an Admin arranging the board (feature.ts). */
  menu?: React.ReactNode;
}) {
  const [box, { width }] = useSize<HTMLDivElement>();
  // The board is the showcase, so its tiles play, but only while on screen, and not while a peek covers them.
  const visible = useNear(box, { release: true });
  const { width: w, height: h } = tile.size;
  const { feature } = tile;
  // The tile's place on the board (its share of the row, by its shape); the button fills it.
  const frame = 'relative block w-full min-w-0 lg:[flex:var(--grow)_1_0%]';
  const place = { '--grow': w / h, aspectRatio: `${w} / ${h}` } as React.CSSProperties;
  const button = (
    <button
      ref={tileRef}
      type='button'
      onClick={event => onOpen(event.currentTarget.getBoundingClientRect())}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      aria-label={`${feature.title}. ${feature.line}`}
      className={cn(
        'group absolute inset-0 block h-full w-full overflow-hidden rounded-2xl bg-card text-left outline-none ring-1 ring-border transition-[opacity,box-shadow] duration-450 ease-out hover:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)] hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none',
        // The rest of the board steps back only a little, and slowly, so moving across it doesn't flicker.
        dimmed && 'opacity-85',
        lifted && 'invisible',
      )}
    >
      <div ref={box} className='absolute inset-0'>
        <Work tile={tile} origin={origin} width={width} height={(width * h) / w} still={!visible || paused} />
      </div>
      {/* The name sits in the corner. Where there's a pointer it fades in on hover or focus, so the board reads as pictures
          first; on touch screens, with no hover, it always shows. It only fades, so nothing moves under the pointer. */}
      <span className='pointer-events-none absolute bottom-3 left-3 flex max-w-[calc(100%-24px)] items-center gap-1.5 rounded-full bg-background/85 py-1.5 pr-2.5 pl-3 text-xs font-medium text-foreground ring-1 ring-border backdrop-blur-[8px] transition-opacity duration-150 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:hover)]:opacity-0'>
        <span className='truncate'>{feature.line}</span>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          size={12}
          aria-hidden
          className='text-muted-foreground transition-[opacity,color] duration-250 group-hover:text-foreground group-focus-visible:text-foreground'
        />
      </span>
    </button>
  );
  return menu ? (
    <ContextMenu>
      <ContextMenuTrigger className={frame} style={place}>
        {button}
      </ContextMenuTrigger>
      {menu}
    </ContextMenu>
  ) : (
    <div className={frame} style={place}>
      {button}
    </div>
  );
}

function Peek({
  tiles,
  index,
  origins,
  from,
  tileRect,
  onIndex,
  onClosed,
}: {
  tiles: Tile[];
  index: number;
  origins: Record<string, ArtifactContext>;
  from: DOMRect;
  tileRect: (i: number) => DOMRect | undefined;
  onIndex: (i: number) => void;
  onClosed: () => void;
}) {
  const tile = tiles[index]!;
  const { feature, visual } = tile;
  const { width: w, height: h } = tile.size;
  const [stage, size] = useSize<HTMLDivElement>();
  const art = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const aside = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const [ready, setReady] = useState(false);
  const closing = useRef(false);
  // An Admin can change what the peek says, in place (PeekEditor.tsx). Moving to another visual leaves editing.
  const me = useMe();
  const manifest = useManifest();
  const project = visual && data(manifest)?.projects.find(p => p.id === visual.project);
  const defaults = project
    ? featuredDefaults(project)
    : feature.file !== undefined
      ? featuredFileDefaults(feature.file, origins[tile.id]?.proto.title ?? feature.title)
      : null;
  const [editing, setEditing] = useState(false);
  useEffect(() => setEditing(false), [index]);
  const scale = size.width && size.height ? Math.min(size.width / w, size.height / h) : 0;

  // The transform that puts the visual where a tile is.
  const toward = (rect: DOMRect) => {
    const target = art.current!.getBoundingClientRect();
    return `translate(${rect.left - target.left}px, ${rect.top - target.top}px) scale(${rect.width / target.width}, ${rect.height / target.height})`;
  };
  // Opening: the scrim acknowledges the click at once, then, once the live view has drawn (so a blank frame never grows,
  // and never for long), the visual grows out of its tile and the words arrive with it. Its corners keep the tile's
  // radius as it grows, since the scale would otherwise shrink them.
  useEffect(() => {
    if (reducedMotion()) return;
    if (!scrim.current) return;
    scrim.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: motionOf().ms('moderate'), easing: 'ease-out' });
  }, []);
  useEffect(() => {
    if (ready || !scale) return;
    const signal = { cancelled: false };
    void whenDrawn(() => art.current, signal).then(() => setReady(true));
    return () => {
      signal.cancelled = true;
    };
  }, [scale, ready]);
  useLayoutEffect(() => {
    if (!ready || opened.current || !art.current) return;
    opened.current = true;
    if (reducedMotion()) return;
    const target = art.current.getBoundingClientRect();
    const start = TILE_RADIUS * (target.width / from.width);
    const { ease, ms } = motionOf();
    art.current.animate([{ transform: toward(from), borderRadius: `${start}px` }, { transform: 'none' }], { duration: ms('slow'), easing: ease });
    aside.current?.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], {
      duration: ms('slow'),
      delay: 140,
      easing: ease,
      fill: 'backwards',
    });
  }, [ready]);
  // Moving between featured tiles: the words cross-fade, and the next visual stays hidden until it has drawn, then settles
  // in, so an empty frame never fades up.
  const shown = useRef(index);
  const [settled, setSettled] = useState(true);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    const motion = !reducedMotion();
    const { ease, ms } = motionOf();
    if (motion) aside.current?.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: ms('moderate'), easing: ease });
    setSettled(false);
    const signal = { cancelled: false };
    void whenDrawn(() => art.current, signal).then(() => {
      setSettled(true);
      if (motion) art.current?.animate([{ opacity: 0, transform: 'scale(0.985)' }, { opacity: 1, transform: 'none' }], { duration: ms('moderate'), easing: ease });
    });
    return () => {
      signal.cancelled = true;
    };
  }, [index]);

  // Closing: back into its tile, when the tile is on screen; otherwise a fade.
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    const rect = tileRect(index);
    if (reducedMotion() || !art.current) return onClosed();
    const visible = rect && rect.bottom > 0 && rect.top < window.innerHeight;
    const { ease, ms } = motionOf();
    const done = visible
      ? art.current.animate(
          [
            { transform: 'none' },
            { transform: toward(rect), borderRadius: `${TILE_RADIUS * (art.current.getBoundingClientRect().width / rect.width)}px` },
          ],
          { duration: ms('slow'), easing: ease, fill: 'forwards' },
        )
      : art.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms('quick'), fill: 'forwards' });
    // The scrim lifts on the same curve as the visual's return, so the board shows as the visual lands.
    scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: visible ? ms('slow') : ms('quick'),
      easing: visible ? ease : 'ease-out',
      fill: 'forwards',
    });
    aside.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms('quick'), fill: 'forwards' });
    done.finished.then(onClosed, onClosed);
  }, [index, tileRect, onClosed]);

  const step = useCallback((by: number) => onIndex((index + by + tiles.length) % tiles.length), [index, onIndex, tiles.length]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (editing) return; // the editor has the keys while it's open
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    // Captured, since the dialog's popup stops arrow keys on their way up (Base UI); the editor has them while it's open.
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [close, step, editing]);

  // The peek's own controls: the platform's outline button (its hover, press and focus states) made round and floating,
  // each with its key in a tooltip.
  const control = 'rounded-full';
  const tip = (label: string, key: string, button: React.ReactElement) => (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side='bottom'>
        {label}
        <Kbd>{key}</Kbd>
      </TooltipContent>
    </Tooltip>
  );
  return (
    // The system's dialog, for what a modal owes: the page behind it inert, focus kept inside and returned, Escape. Its
    // popup is unstyled, so the peek keeps its own scrim and grows from its tile and back (open and close, above). The
    // dialog stays open until the closing motion ends; asking to close (Escape) starts it, except while editing.
    <Dialog open onOpenChange={next => !next && !editing && close()}>
      <DialogPortal>
        {/* Focus starts on the peek itself, not on the first thing that takes it: the live visual is an interactive frame,
            and keys pressed inside a frame stay there, so the arrows and Escape would do nothing. Clicking into the visual
            gives it the keys; clicking beside it gives them back. Focus goes back to the tile it came from, which the board
            does as the visual lands (closed, below). */}
        <DialogPopup
          ref={dialog}
          aria-label={feature.title}
          initialFocus={dialog}
          finalFocus={false}
          className='fixed inset-0 z-50 outline-none'
        >
      <div ref={scrim} className='absolute inset-0 bg-background/92 backdrop-blur-[16px]' onClick={close} />
      <div className='pointer-events-none relative grid h-full grid-cols-1 grid-rows-[minmax(0,1fr)_auto] gap-6 p-4 sm:p-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-1 lg:gap-12 lg:p-12'>
        <div ref={stage} className='flex min-h-0 items-center justify-center'>
          {scale > 0 && (
            <div
              ref={art}
              key={tile.id}
              className='pointer-events-auto origin-top-left overflow-hidden rounded-[calc(var(--radius)*2.2)] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.45)] ring-1 ring-border'
              style={{ width: w * scale, height: h * scale, opacity: ready && settled ? 1 : 0 }}
            >
              <Work tile={tile} origin={origins[tile.id]} width={w * scale} height={h * scale} interactive />
            </div>
          )}
        </div>
        <aside
          ref={aside}
          className='pointer-events-auto flex flex-col justify-center pb-2 lg:pb-0'
          // The words wait for the visual, and arrive with it.
          style={{ opacity: ready ? undefined : 0 }}
        >
          {editing && defaults ? (
            <PeekEditor feature={feature} defaults={defaults} onDone={() => setEditing(false)} />
          ) : (
            <>
              <div className='text-sm text-muted-foreground'>{feature.line}</div>
              <h2 className='mt-1.5 text-2xl leading-tight font-semibold tracking-tight text-balance text-foreground'>{feature.title}</h2>
              {feature.summary && <p className='mt-4 text-base leading-relaxed text-pretty text-muted-foreground'>{feature.summary}</p>}
              {/* One action, the entry's first link, so the peek leads somewhere rather than offering a menu. */}
              {feature.links[0] && (
                <Go
                  href={feature.links[0].href}
                  className={cn(buttonVariants({ size: 'lg' }), 'mt-7 h-11 justify-between gap-3 rounded-full px-5')}
                >
                  {feature.links[0].label}
                </Go>
              )}
            </>
          )}
          {/* Quiet controls under the action: step through the board around where you are in it, and, for an Admin, edit
              these words. Closing is the corner's, as in any overlay. */}
          {!editing && (
            <div className='mt-6 flex items-center gap-1 text-muted-foreground'>
              {tip(
                'Previous',
                '←',
                <Button variant='ghost' size='icon-sm' onClick={() => step(-1)} aria-label='Previous'>
                  <HugeiconsIcon icon={ArrowLeft02Icon} />
                </Button>,
              )}
              <span className='min-w-12 text-center text-xs tabular-nums'>
                {index + 1} of {tiles.length}
              </span>
              {tip(
                'Next',
                '→',
                <Button variant='ghost' size='icon-sm' onClick={() => step(1)} aria-label='Next'>
                  <HugeiconsIcon icon={ArrowRight02Icon} />
                </Button>,
              )}
              {canFeature(me) && defaults && (
                <Button variant='ghost' size='sm' className='ml-auto' onClick={() => setEditing(true)}>
                  <HugeiconsIcon icon={PencilEdit02Icon} data-icon='inline-start' /> Edit
                </Button>
              )}
            </div>
          )}
        </aside>
      </div>
      {tip(
        'Close',
        'Esc',
        <Button
          variant='outline'
          size='icon-lg'
          onClick={close}
          aria-label='Close'
          className={cn(control, 'absolute top-4 right-4 shadow-sm sm:top-6 sm:right-6')}
        >
          <HugeiconsIcon icon={Cancel01Icon} />
        </Button>,
      )}
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}

export function Board({ manifest }: { manifest: Manifest }) {
  const index = data(manifest);
  const tiles: Tile[] = [];
  for (const feature of index?.featured ?? []) {
    if (feature.file !== undefined) {
      tiles.push({ feature, id: feature.file, size: feature.size });
      continue;
    }
    const visual = index!.visuals.find(v => v.versions.some(version => version.studioId === feature.visual));
    if (visual?.selected) tiles.push({ feature, id: visual.id, size: sizeOf(visual), visual });
  }
  const visuals = useStable(tiles.flatMap(p => p.visual ?? []));
  // An Admin arranges the board from it: each tile's right-click menu moves it or takes it off (feature.ts).
  const arranging = canFeature(useMe());
  const visualOrigins = useOrigins(manifest, visuals);
  const fileOrigins = useFileOrigins(manifest, tiles.flatMap(p => p.feature.file ?? []));
  const origins = { ...visualOrigins, ...fileOrigins };
  const [open, setOpen] = useState<{ index: number; from: DOMRect } | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  // The spotlight starts only once the pointer rests on a tile, so passing over the board on the way elsewhere leaves it
  // alone; moving from one tile to the next follows at once. Leaving clears it a moment later, so crossing the gap to the
  // next tile doesn't flash the board.
  const leave = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hover = (i: number, on: boolean) => {
    clearTimeout(leave.current);
    if (on) leave.current = setTimeout(() => setHovered(i), hovered === null ? 180 : 0);
    else leave.current = setTimeout(() => setHovered(current => (current === i ? null : current)), 160);
  };
  useEffect(() => () => clearTimeout(leave.current), []);
  const tileEls = useRef<(HTMLButtonElement | null)[]>([]);
  const tileRect = useCallback((i: number) => tileEls.current[i]?.getBoundingClientRect(), []);
  // Back to the tile it came from, once the dialog has gone and the board can take focus again.
  const closed = useCallback(() => {
    setOpen(current => {
      if (current) {
        const tile = tileEls.current[current.index];
        requestAnimationFrame(() => tile?.focus({ preventScroll: true }));
      }
      return null;
    });
  }, []);
  // The tiles rise in, one after another, the first time the board appears, showing the work rather than empty frames: the
  // board waits, hidden, for the pictures on screen to decode (Live shows each tile's picture until its live view draws),
  // though never longer than ENTRANCE_WAIT, so a slow network still gets its entrance.
  const grid = useRef<HTMLDivElement>(null);
  const entered = useRef(false);
  useLayoutEffect(() => {
    if (entered.current || !tiles.length || reducedMotion() || !grid.current) return;
    entered.current = true;
    const board = grid.current;
    board.style.opacity = '0';
    let cancelled = false;
    const onScreen = [...board.querySelectorAll('img')].filter(img => {
      const rect = img.getBoundingClientRect();
      return rect.width > 0 && rect.top < window.innerHeight;
    });
    const pictures = Promise.all(onScreen.map(img => img.decode().catch(() => undefined)));
    const wait = new Promise(resolve => setTimeout(resolve, ENTRANCE_WAIT));
    let started = false;
    void Promise.race([pictures, wait]).then(() => {
      if (cancelled) return;
      started = true;
      const { ease, ms } = motionOf();
      tileEls.current.forEach((el, i) =>
        el?.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], {
          duration: ms('slower'),
          delay: i * 70,
          easing: ease,
          fill: 'backwards',
        }),
      );
      board.style.opacity = '';
    });
    return () => {
      cancelled = true;
      // Undone before it started (React runs effects twice in development): the next run waits again.
      if (!started) entered.current = false;
      board.style.opacity = '';
    };
  }, [tiles.length]);
  if (!tiles.length) return null;
  return (
    <section aria-label='Featured' className='mx-auto w-full max-w-[1600px] px-4 pb-20 sm:px-6'>
      <h2 className='mb-4 px-1 text-sm font-medium text-foreground'>Featured</h2>
      <div ref={grid} className='flex flex-col gap-3 sm:gap-4'>
        {rowsOf(tiles).map(row => (
          <div key={row[0]!.tile.id} className='flex flex-col gap-3 sm:gap-4 lg:flex-row'>
            {row.map(({ tile, index: i }) => (
              <Tile
                key={tile.id}
                tile={tile}
                origin={origins[tile.id]}
                dimmed={hovered !== null && hovered !== i}
                paused={open !== null}
                lifted={open?.index === i}
                onHover={on => hover(i, on)}
                onOpen={from => setOpen({ index: i, from })}
                tileRef={el => {
                  tileEls.current[i] = el;
                }}
                menu={
                  arranging && (
                    <ContextMenuContent className='min-w-44'>
                      <ContextMenuItem disabled={i === 0} onClick={() => void changeFeatured({ op: 'move', by: -1 }, featuredId(tile.feature))}>
                        <HugeiconsIcon icon={ArrowLeft01Icon} /> Move earlier
                      </ContextMenuItem>
                      <ContextMenuItem
                        disabled={i === tiles.length - 1}
                        onClick={() => void changeFeatured({ op: 'move', by: 1 }, featuredId(tile.feature))}
                      >
                        <HugeiconsIcon icon={ArrowRight01Icon} /> Move later
                      </ContextMenuItem>
                      <ContextMenuSeparator />
                      <ContextMenuItem variant='destructive' onClick={() => void changeFeatured({ op: 'remove' }, featuredId(tile.feature))}>
                        <HugeiconsIcon icon={StarOffIcon} /> Remove from Featured
                      </ContextMenuItem>
                    </ContextMenuContent>
                  )
                }
              />
            ))}
          </div>
        ))}
      </div>
      {open && (
        <Peek
          tiles={tiles}
          index={open.index}
          from={open.from}
          origins={origins}
          tileRect={tileRect}
          onIndex={i => setOpen(current => current && { ...current, index: i })}
          onClosed={closed}
        />
      )}
    </section>
  );
}
