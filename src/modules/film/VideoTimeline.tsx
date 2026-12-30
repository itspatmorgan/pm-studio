// The video from end to end, in the panel along the bottom. The column on the left says what kind of thing a row holds (Notes, Shots, Moves,
// Sounds), and each thing carries its own name. Rows scroll under the ruler, and zooming in spreads time out, so it holds one shot or
// fifty. Drag anywhere to look around; drag a move, or either end of it, to change when it happens. Folded, it's one line that still
// plays the video.
import { type KeyboardEvent, memo, type PointerEvent, type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import { MinusSignIcon, PauseIcon, PlayIcon, PlusSignIcon, PreviousIcon, VolumeHighIcon, VolumeOffIcon } from '@hugeicons/core-free-icons';
import { cn } from '#studio/runtime';
import { STAGE_TOOLBAR, StagePanel, stageControl, StageTip, useSize, useStagePanel } from '#studio/ui';
import { type Amount, isStretch, type Kind, moved, type Part, type Stretch } from './dials.ts';
import type { Note, Peaks, Shown } from './video.ts';
import type { Desk } from './VideoPage';
import { type Live, useLive } from './VideoStage';
import { KIND } from './kinds';
import { clock, groupsOf, labelled, lanesOf, nameOf, ticksOf } from './lanes.ts';

const PANEL = { initial: 260, min: 120, max: 640, share: 0.6 };
/** The column that names the rows, the ruler, and each kind of row, in pixels. */
const NAMES = 100;
const RULER = 24;
const NOTE = 24;
const SHOT = 52;
const MOVE = 26;
const SOUND = 32;
const AFTER = 36;
const GAP = 4;
const CLOSEST = 24;
const NUDGE = 0.05;

export function VideoTimeline(desk: Desk) {
  const { live } = desk;
  const panel = useStagePanel('film:timeline', PANEL);
  const [zoom, setZoom] = useState(1);
  const closer = (by: number) => setZoom(was => Math.min(CLOSEST, Math.max(1, was * by)));
  return (
    <StagePanel
      panel={panel}
      label='Timeline'
      folded={
        <>
          <Transport live={live} />
          <Scrub {...desk} />
        </>
      }
      toolbar={
        <>
          <Transport live={live} />
          <div role='group' aria-label='Zoom' className='ml-auto flex items-center gap-0.5'>
            <Control label='Zoom out' icon={MinusSignIcon} off={zoom === 1} onPress={() => closer(1 / 1.5)} />
            <StageTip label='Fit the whole video'>
              <button type='button' disabled={zoom === 1} onClick={() => setZoom(1)} className={cn(stageControl, 'h-6 min-w-10 px-1.5 text-[11px] leading-[16px] tabular-nums')}>
                {zoom === 1 ? 'Fit' : `${zoom.toFixed(1)}×`}
              </button>
            </StageTip>
            <Control label='Zoom in' icon={PlusSignIcon} off={zoom === CLOSEST} onPress={() => closer(1.5)} />
          </div>
        </>
      }
    >
      <Tracks {...desk} height={panel.size - STAGE_TOOLBAR} zoom={zoom} onZoom={closer} />
    </StagePanel>
  );
}

function Control({ label, keys, icon, off, onPress }: { label: string; keys?: string; icon: IconSvgElement; off?: boolean; onPress(): void }) {
  return (
    <StageTip label={label} keys={keys}>
      <button type='button' aria-label={label} disabled={off} onClick={onPress} className={cn(stageControl, 'size-6 disabled:opacity-40')}>
        <HugeiconsIcon icon={icon} size={14} />
      </button>
    </StageTip>
  );
}

function Transport({ live }: { live: Live }) {
  const playing = useLive(live, state => state.playing);
  const hearing = useLive(live, state => state.hearing);
  const length = useLive(live, state => state.length);
  const at = useLive(live, state => state.at.toFixed(1));
  return (
    <div role='group' aria-label='Playback' className='flex shrink-0 items-center gap-0.5'>
      <span aria-hidden className='mr-1.5 ml-1 h-4 w-px shrink-0 bg-border' />
      <Control label='From the start' icon={PreviousIcon} onPress={() => live.seek(0)} />
      <Control label={playing ? 'Pause' : 'Play'} keys='Space' icon={playing ? PauseIcon : PlayIcon} onPress={() => (playing ? live.pause() : live.play())} />
      <Control label={hearing ? 'Turn sound off' : 'Turn sound on'} icon={hearing ? VolumeHighIcon : VolumeOffIcon} onPress={() => live.hear(!hearing)} />
      <p className='ml-1.5 text-xs text-muted-foreground tabular-nums'>
        <span className='inline-block min-w-8 text-right font-medium text-foreground'>{at}s</span> / {length.toFixed(1)}s
      </p>
    </div>
  );
}

/** The whole video on one line, to look around it with the panel folded. */
function Scrub({ live, directing }: Desk) {
  const at = useLive(live, state => state.at);
  const length = useLive(live, state => state.length) || 1;
  const { video } = useSyncExternalStore(directing.subscribe, directing.now);
  const line = useRef<HTMLDivElement>(null);
  const seek = (e: PointerEvent) => {
    const box = line.current!.getBoundingClientRect();
    live.seek(((e.clientX - box.left) / box.width) * length);
  };
  const share = (seconds: number) => `${Math.min(1, seconds / length) * 100}%`;
  return (
    <div
      ref={line}
      data-scrub=''
      role='slider'
      tabIndex={0}
      aria-label='Moment'
      aria-valuemin={0}
      aria-valuemax={length}
      aria-valuenow={Math.round(at * 10) / 10}
      className='relative mx-2 flex h-6 min-w-0 flex-1 cursor-ew-resize touch-none items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
      onPointerDown={e => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        seek(e);
      }}
      onPointerMove={e => e.buttons === 1 && seek(e)}
    >
      <span className='h-[3px] w-full overflow-hidden rounded-full bg-foreground/15'>
        <span className='block h-full bg-foreground/70' style={{ width: share(at) }} />
      </span>
      {video.notes.map(note => (
        <span key={note.id} aria-hidden className='absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-info-foreground ring-2 ring-background' style={{ left: share(note.at) }} />
      ))}
    </div>
  );
}

/** A move with when its shot starts, kept inside that shot. */
function within(dial: Stretch, clips: Shown[]) {
  const shot = dial.in ? clips.find(({ id }) => id === dial.in) : undefined;
  return { from: shot?.at ?? 0, dial: shot ? { ...dial, until: Math.min(dial.until, shot.length) } : dial };
}

const inside = (n: number, least: number, most: number) => Math.min(most, Math.max(least, n));

function Tracks({ live, directing, editable, height, zoom, onZoom, note: open, onNote }: Desk & { height: number; zoom: number; onZoom(by: number): void }) {
  const [measure, room] = useSize<HTMLDivElement>();
  const view = useRef<HTMLDivElement>(null);
  const clips = useLive(live, state => state.clips);
  const dials = useLive(live, state => state.dials);
  const now = useLive(live, state => state.length);
  const { video } = useSyncExternalStore(directing.subscribe, directing.now);
  // While the video's own length is being dragged, a second stays as wide as it was, so what's held stays under the pointer.
  const [held, setHeld] = useState<number>();
  const [moving, setMoving] = useState(false);
  const scale = (Math.max(120, room.width - NAMES - AFTER) * zoom) / (held ?? (now || 1));
  const width = Math.max(now, held ?? 0) * scale;
  const edge = width + AFTER;
  const shots = useMemo(() => {
    const seen = clips.filter(({ kind }) => kind === 'Video');
    const lanes = lanesOf(seen.map(({ at, length }) => ({ from: at, to: at + length })));
    return seen.map((clip, i) => ({ clip, lane: lanes[i]! }));
  }, [clips]);
  const moves = Object.entries(dials ?? {}).flatMap(([name, stretch]) => {
    if (!isStretch(stretch)) return [];
    const { dial, from } = within(stretch, clips);
    const left = (from + dial.at) * scale;
    const bar = Math.max(20, dial.for * scale);
    return [{ name, dial, from, left, width: bar, label: labelled(`${dial.label} 0.00s`, { left, width: bar }, edge) }];
  });
  // What's being dragged stays on its row until it's let go.
  const rows = useRef<number[]>([]);
  if (!moving) rows.current = lanesOf(moves.map(({ label }) => label));
  // A sound that plays often is named once.
  const sounds = groupsOf(clips.filter(({ kind }) => kind === 'Audio'), nameOf).map(([name, all]) => {
    const each = [...all].sort((a, b) => a.at - b.at);
    const left = each[0]!.at * scale;
    const end = Math.max(...each.map(({ at, length }) => (at + length) * scale));
    return { name, clips: each, left, width: end - left, label: labelled(name, { left, width: end - left, first: each[0]!.length * scale }, edge) };
  });
  const heard = lanesOf(sounds.map(({ label }) => label));

  // Zooming keeps what's under the pointer where it is, or the playhead when it's done with a button.
  const keep = useRef<{ time: number; x: number }>(undefined);
  const was = useRef(scale);
  useLayoutEffect(() => {
    const box = view.current!;
    if (was.current !== scale && !held) {
      const at = live.state().at;
      const { time, x } = keep.current ?? { time: at, x: inside(NAMES + at * was.current - box.scrollLeft, NAMES, box.clientWidth) };
      box.scrollLeft = NAMES + time * scale - x;
    }
    keep.current = undefined;
    was.current = scale;
  }, [scale, held, live]);
  useEffect(() => {
    const box = view.current!;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const x = e.clientX - box.getBoundingClientRect().left;
      keep.current = { time: Math.max(0, (box.scrollLeft + x - NAMES) / was.current), x };
      onZoom(Math.exp(-e.deltaY / 200));
    };
    box.addEventListener('wheel', wheel, { passive: false });
    return () => box.removeEventListener('wheel', wheel);
  }, []);
  // The view turns the page when the video plays out of it.
  useEffect(
    () =>
      live.subscribe(() => {
        const { playing, at } = live.state();
        const box = view.current;
        if (!playing || !box) return;
        const x = at * was.current;
        if (x < box.scrollLeft || x > box.scrollLeft + box.clientWidth - NAMES) box.scrollLeft = Math.max(0, x - 24);
      }),
    [live],
  );

  const secondsAt = (x: number) => {
    const box = view.current!;
    return (x - box.getBoundingClientRect().left + box.scrollLeft - NAMES) / scale;
  };
  const scrub = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      live.seek(secondsAt(e.clientX));
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (e.buttons === 1 && e.currentTarget.hasPointerCapture(e.pointerId)) live.seek(secondsAt(e.clientX));
    },
  };
  /** Something held by the pointer: `move` hears how many seconds it has gone since. */
  const drag = (move: (by: number) => void, done?: () => void) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    bar.focus();
    directing.mark();
    const from = secondsAt(e.clientX);
    const over = new AbortController();
    const until = { signal: over.signal };
    bar.addEventListener('pointermove', (next: Event) => move(secondsAt((next as globalThis.PointerEvent).clientX) - from), until);
    for (const end of ['pointerup', 'pointercancel'] as const) bar.addEventListener(end, () => (over.abort(), done?.()), until);
  };
  const nudge = (move: (by: number) => void) => (e: KeyboardEvent) => {
    const by = { ArrowLeft: -NUDGE, ArrowRight: NUDGE }[e.key];
    if (!by) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) directing.mark();
    move(e.shiftKey ? by * 10 : by);
  };
  // Held still, it shows the moment that's being moved.
  const look = (at: number) => !live.state().playing && live.seek(at);
  const place = (name: string, dial: Stretch, from: number, part: Part) => (by: number) => {
    const to = moved(dial, part, by);
    directing.set(name, to);
    look(from + (part === 'end' ? to.at + to.for : to.at));
  };
  const trim = (name: string, dial: Amount) => (by: number) => {
    const steps = Math.round((dial.value + by - dial.min) / dial.step);
    directing.set(name, inside(Number((dial.min + steps * dial.step).toFixed(4)), dial.min, dial.max));
  };

  return (
    <div ref={measure}>
      <div ref={view} className='relative overflow-auto overscroll-contain select-none [scrollbar-width:thin]' style={{ height }}>
        <div className='relative min-h-full' style={{ width: NAMES + width + AFTER }}>
          <div className='sticky top-0 z-30 flex border-b border-border bg-background' style={{ height: RULER }}>
            <div className='sticky left-0 z-10 shrink-0 bg-background' style={{ width: NAMES }} />
            <div className='relative flex-1 cursor-ew-resize touch-none' {...scrub}>
              <Ruler length={Math.max(now, held ?? 0)} scale={scale} />
              <Playhead live={live} scale={scale} head />
            </div>
          </div>
          <div className='relative flex flex-col gap-2 py-1.5'>
            {video.notes.length > 0 && (
              <Rows kind='Notes' lanes={[0]} height={NOTE} scrub={scrub}>
                {video.notes.map((note, i) => (
                  <NoteMark key={note.id} note={note} left={note.at * scale} room={((video.notes[i + 1]?.at ?? Number.POSITIVE_INFINITY) - note.at) * scale} on={open?.id === note.id} onOpen={() => onNote({ at: note.at, id: note.id })} />
                ))}
              </Rows>
            )}
            <Rows kind='Shots' lanes={shots.map(({ lane }) => lane)} height={SHOT} scrub={scrub}>
              {shots.map(({ clip, lane }, i) => {
                const trims = clip.trims && dials?.[clip.trims];
                const set = editable && clip.trims && trims && !isStretch(trims) ? trim(clip.trims, trims) : undefined;
                return (
                  <Placed key={clip.id ?? i} clip={clip} scale={scale} top={lane * (SHOT + GAP)} height={SHOT}>
                    <ShotCard clip={clip} live={live} width={clip.length * scale} />
                    {set && (
                      <button
                        type='button'
                        aria-label={`${nameOf(clip)}, end`}
                        className={cn(END, 'right-0')}
                        onPointerDown={e => {
                          setHeld(now);
                          drag(set, () => setHeld(undefined))(e);
                        }}
                        onKeyDown={nudge(set)}
                      />
                    )}
                  </Placed>
                );
              })}
            </Rows>
            {moves.length > 0 && (
              <Rows kind='Moves' lanes={rows.current} height={MOVE} scrub={scrub}>
                {moves.map(({ name, dial, from, left, width: bar, label }, i) => (
                  <div key={name} title={dial.about} className='absolute inset-x-0' style={{ top: (rows.current[i] ?? 0) * (MOVE + GAP), height: MOVE }}>
                    <Move
                      dial={dial}
                      left={left}
                      width={bar}
                      editable={editable}
                      handle={part => ({
                        onPointerDown: e => {
                          setMoving(true);
                          drag(place(name, dial, from, part), () => setMoving(false))(e);
                        },
                        onKeyDown: nudge(place(name, dial, from, part)),
                      })}
                    />
                    <BarName name={dial.label} says={`${dial.for.toFixed(2)}s`} left={left} width={bar} label={label} />
                  </div>
                ))}
              </Rows>
            )}
            {sounds.length > 0 && (
              <Rows kind='Sounds' lanes={heard} height={SOUND} scrub={scrub}>
                {sounds.map(({ name, clips: each, left, width: all, label }, i) => (
                  <div key={name} role='group' aria-label={name} className='absolute inset-x-0' style={{ top: heard[i]! * (SOUND + GAP), height: SOUND }}>
                    {each.map((clip, k) => (
                      <Placed key={k} clip={clip} scale={scale} top={0} height={SOUND}>
                        <Wave clip={clip} live={live} />
                      </Placed>
                    ))}
                    <BarName name={name} left={left} width={all} label={label} />
                  </div>
                ))}
              </Rows>
            )}
          </div>
          <div aria-hidden className='pointer-events-none absolute inset-y-0 z-10' style={{ left: NAMES }}>
            <Playhead live={live} scale={scale} />
          </div>
        </div>
      </div>
    </div>
  );
}

const END = 'absolute inset-y-0 z-10 w-2.5 cursor-col-resize touch-none rounded-md outline-none after:absolute after:inset-y-1.5 after:left-1 after:w-0.5 after:rounded-full after:bg-foreground/40 hover:after:bg-foreground focus-visible:ring-2 focus-visible:ring-ring';

const Ruler = memo(({ length, scale }: { length: number; scale: number }) => (
  <>
    {ticksOf(length, scale).map(s => (
      <span key={s} className='absolute bottom-0 h-3 border-l border-border pl-2 text-[11px] leading-[8px] text-muted-foreground tabular-nums' style={{ left: s * scale }}>
        {clock(s)}
      </span>
    ))}
  </>
));

/** A note at its moment, as much of it as there's room for. Opening it is how it's read, changed or removed (VideoPage, NoteSheet). */
function NoteMark({ note, left, room, on, onOpen }: { note: Note; left: number; room: number; on: boolean; onOpen(): void }) {
  return (
    <button
      type='button'
      data-note-trigger=''
      title={note.says}
      aria-label={`Note at ${note.at.toFixed(1)} seconds: ${note.says}`}
      aria-expanded={on}
      className={cn('absolute inset-y-0.5 flex min-w-3 items-center gap-1.5 overflow-hidden rounded-r-md border-l-2 border-info-foreground bg-muted px-1.5 text-[11px] text-foreground outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring', on && 'bg-foreground/15')}
      style={{ left, maxWidth: Math.max(12, Math.min(220, room - 3)) }}
      onPointerDown={e => e.stopPropagation()}
      onClick={onOpen}
    >
      <span className='truncate'>{note.says}</span>
    </button>
  );
}

/** Moved by itself with every frame, so nothing else on the timeline is drawn again. */
function Playhead({ live, scale, head }: { live: Live; scale: number; head?: boolean }) {
  const at = useLive(live, state => state.at);
  const style = { transform: `translateX(${at * scale}px)` };
  if (head) return <span aria-hidden className='pointer-events-none absolute bottom-0 left-0 z-10 -ml-[4.5px] h-2.5 w-[9px] rounded-t-[3px] rounded-b-[5px] bg-foreground' style={style} />;
  return <span className='absolute inset-y-0 left-0 w-px bg-foreground' style={style} />;
}

type Scrubs = { onPointerDown(e: PointerEvent<HTMLElement>): void; onPointerMove(e: PointerEvent<HTMLElement>): void };
/** The rows that hold one kind of thing, named once. */
function Rows({ kind, lanes, height, scrub, children }: { kind: Kind | 'Notes'; lanes: number[]; height: number; scrub: Scrubs; children: ReactNode }) {
  const count = Math.max(0, ...lanes) + 1;
  return (
    <div role='group' aria-label={kind} className='flex' style={{ height: count * (height + GAP) - GAP }}>
      <div className='sticky left-0 z-20 shrink-0 bg-background' style={{ width: NAMES }}>
        <span title={KIND[kind].about} className='flex w-fit items-center gap-2 pl-[13px] text-xs text-muted-foreground' style={{ height }}>
          <HugeiconsIcon icon={KIND[kind].icon} size={14} className='shrink-0' />
          {kind}
        </span>
      </div>
      <div className='relative flex-1 touch-none' {...scrub}>
        {children}
      </div>
    </div>
  );
}

const Placed = ({ clip, scale, top, height, children }: { clip: Shown; scale: number; top: number; height: number; children: ReactNode }) => (
  <div className='absolute' style={{ top, height, left: clip.at * scale, width: Math.max(3, clip.length * scale - 1) }}>
    {children}
  </div>
);

/** What a bar is called, in it or beside it. */
function BarName({ name, says, left, width, label }: { name: string; says?: string; left: number; width: number; label: ReturnType<typeof labelled> }) {
  const at = label.at === 'in' ? { left: left + 10 } : label.at === 'after' ? { left: left + width + 6 } : { left: label.from, width: left - label.from - 6 };
  return (
    <span className={cn('pointer-events-none absolute inset-y-0 z-[1] flex items-center gap-1.5 text-[11px] whitespace-nowrap text-foreground', label.at === 'before' && 'justify-end')} style={at}>
      {name}
      {says && <span className='text-muted-foreground tabular-nums'>{says}</span>}
    </span>
  );
}

/** A shot: a card with its name over its pictures, as a visual's version is. */
const ShotCard = memo(({ clip, live, width }: { clip: Shown; live: Live; width: number }) => {
  const HIGH = SHOT - 20;
  const wide = (HIGH * 16) / 9;
  const { strip, picture } = clip;
  return (
    <div title={clip.about} className='absolute inset-0 flex flex-col overflow-hidden rounded-md border border-border bg-background'>
      <p className='h-[18px] shrink-0 truncate px-1.5 text-[11px] leading-[18px] text-foreground'>{nameOf(clip)}</p>
      <div className='relative flex-1 overflow-hidden bg-muted'>
        {strip &&
          Array.from({ length: Math.min(400, Math.ceil(width / wide)) }, (_, i) => {
            const moment = clip.from + ((i + 0.5) * wide * clip.length) / width;
            const which = inside(Math.floor(moment / strip.every), 0, strip.count - 1);
            return <span key={i} className='absolute inset-y-0' style={{ left: i * wide, width: wide, backgroundImage: `url("${live.at(strip.src)}")`, backgroundSize: `${strip.count * wide}px ${HIGH}px`, backgroundPosition: `${-which * wide}px 0` }} />;
          })}
        {picture && <span className='absolute inset-0' style={{ backgroundImage: `url("${live.at(picture)}")`, backgroundSize: `auto ${HIGH}px`, backgroundRepeat: 'repeat-x' }} />}
      </div>
    </div>
  );
});

function Move({ dial, left, width, editable, handle }: { dial: Stretch; left: number; width: number; editable: boolean; handle(part: Part): { onPointerDown(e: PointerEvent<HTMLElement>): void; onKeyDown(e: KeyboardEvent): void } }) {
  return (
    <div className='absolute inset-y-0 rounded-md bg-foreground/10 ring-1 ring-foreground/15 ring-inset hover:bg-foreground/15' style={{ left, width }}>
      {editable && (
        <>
          <button type='button' aria-label={`${dial.label}, ${dial.at.toFixed(2)} to ${(dial.at + dial.for).toFixed(2)} seconds`} {...handle('whole')} className='absolute inset-0 cursor-grab touch-none rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing' />
          <button type='button' aria-label={`${dial.label}, start`} {...handle('start')} className={cn(END, 'left-0')} />
          <button type='button' aria-label={`${dial.label}, end`} {...handle('end')} className={cn(END, 'right-0')} />
        </>
      )}
    </div>
  );
}

const asked = new Map<string, Promise<Peaks>>();
/** How loud a recording is as it goes, asked for once. */
function usePeaks(src: string | undefined) {
  const [peaks, setPeaks] = useState<Peaks>();
  useEffect(() => {
    if (!src) return setPeaks(undefined);
    let here = true;
    if (!asked.has(src)) asked.set(src, fetch(src).then(answer => (answer.ok ? (answer.json() as Promise<Peaks>) : Promise.reject(new Error(src)))));
    asked.get(src)!.then(
      each => here && setPeaks(each),
      () => asked.delete(src),
    );
    return () => void (here = false);
  }, [src]);
  return peaks;
}

const Wave = memo(({ clip, live }: { clip: Shown; live: Live }) => {
  const peaks = usePeaks(clip.peaks && live.at(clip.peaks));
  const shape = useMemo(() => {
    if (!peaks) return undefined;
    const first = Math.round(clip.from * peaks.rate);
    const loud = peaks.loud.slice(first, first + Math.ceil(clip.length * peaks.rate));
    // A little of nothing, so silence is still a line. Quiet sounds are drawn up, since that's how they're heard.
    const half = (each: number) => 1 + Math.sqrt(each / 100) * 46;
    const top = loud.map((each, i) => `${i},${50 - half(each)}`);
    const bottom = loud.map((each, i) => `${i},${50 + half(each)}`).reverse();
    return { count: Math.max(1, clip.length * peaks.rate), points: [...top, ...bottom].join(' ') };
  }, [peaks, clip.from, clip.length]);
  return (
    <div className='absolute inset-0 overflow-hidden rounded-md bg-muted'>
      {shape && (
        <svg aria-hidden viewBox={`0 0 ${shape.count} 100`} preserveAspectRatio='none' className='size-full fill-foreground/20'>
          <polygon points={shape.points} />
        </svg>
      )}
    </div>
  );
});
