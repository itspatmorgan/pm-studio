// Where the street's sound is listened to closely, marked and shaped. It plays a fixed take of each light through the
// street's own mix, so a note on a moment means the same moment to whoever reads it.
import { callFunction } from '@module/functions';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { Icon } from '@/systems/material/components/icon';
import { IconButton } from '@/systems/material/components/icon-button';
import { cn } from '@/systems/material/libraries/class-names';
import { SOUND_NOTES, TAGS, type SoundNote } from '../_data/soundNotes';
import type saveMix from '../_functions/save-sound-mix';
import type saveNote from '../_functions/save-sound-note';
import { soundDesk, type Range, type ReadyTake } from '../_lib/soundDesk';
import { LEVEL_RANGE, type Layer, type Mix, type Shape } from '../_lib/soundMix';
import { drawPitch, drawWave, measure, type Shown } from '../_lib/soundPicture';
import { LAYERS, TAKES, renderTake, soundsAt } from '../_lib/soundTake';
import meta from '../meta.json';
import savedMix from '../_sound/mix.json';
import styles from './SoundApp.module.css';

const COLORS: Record<Layer, string> = { street: '#7fcfff', passing: '#fdd663', guitar: '#ffb59d', echo: '#c58af9', touch: '#81c995' };
/** Someone marking what they just heard is this far behind it, at most. */
const REACTION = 1.5;
const CLOSEST = 0.02;

type Selection = Range & { layer: Layer | 'mix' };

const clock = (seconds: number, places = 1) =>
  `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(places).padStart(places ? 3 + places : 2, '0')}`;
const span = ({ from, to }: Range) => {
  const places = to - from < 1 ? 2 : 1;
  return to - from < 0.005 ? clock(from, 2) : `${clock(from, places)} to ${clock(to, places)}`;
};
const layerName = (layer: Layer | 'mix') => (layer === 'mix' ? 'Everything' : LAYERS[layer].label);

export function SoundApp() {
  const desk = soundDesk();
  const [takeId, setTakeId] = useState(TAKES[2]!.id);
  const take = TAKES.find(each => each.id === takeId)!;
  const [stems, setStems] = useState<ReadyTake | null>(null);
  const [problem, setProblem] = useState('');
  const [view, setView] = useState<Range>({ from: 0, to: take.seconds });
  const [picture, setPicture] = useState<'wave' | 'pitch'>('wave');
  const [playing, setPlaying] = useState(desk.playing);
  const [looping, setLooping] = useState(true);
  const [solo, setSolo] = useState<Layer | null>(null);
  const [muted, setMuted] = useState<Layer[]>([]);
  const [volume, setVolume] = useState(0.6);
  const [mix, setMix] = useState<Mix>(savedMix as Mix);
  const [notes, setNotes] = useState<SoundNote[]>(SOUND_NOTES);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [saving, setSaving] = useState('');

  // Answers written into the note files arrive as they're saved.
  useEffect(() => setNotes(SOUND_NOTES), [SOUND_NOTES]);

  useEffect(() => {
    desk.stay();
    desk.onChange = () => setPlaying(desk.playing);
    return () => desk.leave();
  }, [desk]);

  useEffect(() => {
    let current = true;
    const key = [takeId, ...take.clips.map(clip => `${clip.url}@${clip.at}`)].join(' ');
    const use = (made: ReadyTake) => {
      if (!current) return;
      desk.ready.delete(key);
      desk.ready.set(key, made);
      for (const old of desk.ready.keys()) if (desk.ready.size > 2) desk.ready.delete(old);
      desk.use(made.layers, take.seconds);
      setStems(made);
    };
    setProblem('');
    const known = desk.ready.get(key);
    if (known) use(known);
    else {
      setStems(null);
      renderTake(take, desk.load).then(
        layers => use({ layers, shown: new Map([...layers].map(([name, buffer]) => [name, measure(buffer)])) }),
        () => current && setProblem('The recordings didn’t load. Reload to try again.'),
      );
    }
    return () => {
      current = false;
    };
  }, [desk, take, takeId]);

  const heard = (layer: Layer) => (solo ? solo === layer : !muted.includes(layer));
  useEffect(() => {
    for (const layer of take.layers) desk.shape(layer, mix[take.mix][layer], solo ? solo === layer : !muted.includes(layer));
  }, [desk, take, mix, solo, muted]);
  useEffect(() => desk.setVolume(volume), [desk, volume]);

  const [from, to] = [selection?.from, selection?.to];
  useEffect(() => {
    const loop = looping && from !== undefined && to !== undefined && to - from >= CLOSEST ? { from, to } : null;
    const changed = loop?.from !== desk.loop?.from || loop?.to !== desk.loop?.to;
    desk.loop = loop;
    if (!changed || !desk.playing) return;
    // Straight to what was just marked, or on from here once nothing is.
    const wait = window.setTimeout(() => desk.play(loop ? loop.from : desk.time()), 120);
    return () => window.clearTimeout(wait);
  }, [desk, looping, from, to]);

  const chooseTake = (id: string) => {
    if (id === takeId) return;
    desk.pause();
    setTakeId(id);
    setView({ from: 0, to: TAKES.find(each => each.id === id)!.seconds });
    setSelection(null);
    setOpenNote(null);
    setSolo(null);
  };

  const look = useCallback(
    (next: Range) => {
      const length = Math.min(take.seconds, Math.max(CLOSEST, next.to - next.from));
      const start = Math.max(0, Math.min(take.seconds - length, next.from));
      setView({ from: start, to: start + length });
    },
    [take.seconds],
  );
  const zoom = (by: number) => {
    // Around what's marked, or where it's playing, if either is in sight.
    const now = selection ? (selection.from + selection.to) / 2 : desk.time();
    const around = inView(now, view) ? now : (view.from + view.to) / 2;
    look({ from: around - (around - view.from) * by, to: around + (view.to - around) * by });
  };

  const write = async (note: SoundNote) => {
    setNotes(all => [...all.filter(each => each.id !== note.id), note]);
    setSaving('');
    try {
      await callFunction<typeof saveNote>(meta, 'save-sound-note', note);
    } catch (error) {
      setSaving(error instanceof Error ? `That note wasn’t saved. ${error.message}` : 'That note wasn’t saved.');
    }
  };
  const lengths = useMemo(() => new Map<string, number>(), []);
  useEffect(() => {
    for (const { url } of take.clips) void desk.load(url).then(buffer => lengths.set(url, buffer.duration), () => {});
  }, [desk, lengths, take]);
  const makeNote = ({ layer, ...range }: Selection, tags: string[], text: string) => {
    const note: SoundNote = {
      id: `note-${Date.now()}`, take: takeId, layer, ...range, tags, text, status: 'open', reply: '',
      sounds: soundsAt(take, layer, range.from, lengths),
    };
    void write(note);
    return note;
  };
  const markNow = () => {
    const now = desk.time();
    const start = Math.max(desk.loop?.from ?? 0, now - REACTION);
    makeNote({ layer: solo ?? 'mix', from: start, to: Math.max(now, start + 0.05) }, [], '');
  };

  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  keys.current = event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const on = event.target as HTMLElement;
    if (on.closest('textarea, input:not([type=range])')) return;
    const step = event.shiftKey ? 5 : 1;
    if (event.key === ' ' && !on.closest('button')) desk.playing ? desk.pause() : desk.play();
    else if (event.key === 'm' || event.key === 'M') desk.playing && markNow();
    else if (event.key === 'Escape') clear();
    else if (event.key === 'ArrowLeft' && !on.closest('input')) desk.seek(desk.time() - step);
    else if (event.key === 'ArrowRight' && !on.closest('input')) desk.seek(desk.time() + step);
    else return;
    event.preventDefault();
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const clear = () => {
    setSelection(null);
    setOpenNote(null);
  };
  const open = (note: SoundNote) => {
    if (openNote === note.id) return clear();
    setOpenNote(note.id);
    setSelection({ layer: note.layer, from: note.from, to: note.to });
    const around = Math.max(1, (note.to - note.from) * 1.5);
    look({ from: note.from - around, to: note.to + around });
    if (!desk.playing) desk.seek(note.from);
  };

  const here = notes.filter(note => note.take === takeId && note.status !== 'removed').sort((a, b) => a.from - b.from);
  const changed = JSON.stringify(tidy(mix)) !== JSON.stringify(tidy(savedMix as Mix));
  const shape = (layer: Layer, next: Shape) =>
    setMix(all => ({ ...all, [take.mix]: { ...all[take.mix], [layer]: { ...all[take.mix][layer], ...next } } }));
  const useMix = async () => {
    setSaving('');
    try {
      await callFunction<typeof saveMix>(meta, 'save-sound-mix', mix);
    } catch (error) {
      setSaving(error instanceof Error ? `The mix wasn’t saved. ${error.message}` : 'The mix wasn’t saved.');
    }
  };

  return (
    <div className={cn(styles.root, 'flex min-h-dvh flex-col expanded:h-dvh')}>
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 pt-4 pb-3">
        <h1 className="text-title-large">Sound</h1>
        <Choice label="Light" options={TAKES} value={takeId} onChange={chooseTake} />
        <div className="ml-auto flex items-center gap-3">
          <Choice
            label="Picture"
            options={[
              { id: 'wave', label: 'Loudness' },
              { id: 'pitch', label: 'Pitch' },
            ]}
            value={picture}
            onChange={id => setPicture(id as 'wave' | 'pitch')}
          />
          <div className="flex">
            <IconButton icon="zoom_out" label="Zoom out" onClick={() => zoom(2)} disabled={view.to - view.from >= take.seconds} />
            <IconButton icon="zoom_in" label="Zoom in" onClick={() => zoom(0.5)} disabled={view.to - view.from <= CLOSEST} />
            <IconButton icon="fit_width" label="Show the whole take" onClick={() => look({ from: 0, to: take.seconds })} />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col expanded:flex-row">
        <main className="flex min-w-0 flex-1 flex-col px-5 expanded:overflow-y-auto">
          {problem ? (
            <p role="alert" className="py-16 text-center text-body-large">{problem}</p>
          ) : !stems ? (
            <p role="status" className="py-16 text-center text-body-large text-on-surface-variant">Getting the street ready…</p>
          ) : (
            <Timeline
              take={take}
              stems={stems}
              view={view}
              look={look}
              picture={picture}
              notes={here}
              openNote={openNote}
              onNote={open}
              selection={selection}
              onSelect={next => {
                setOpenNote(null);
                setSelection(next);
              }}
              playing={playing}
              heard={heard}
              shapes={mix[take.mix]}
              onShape={shape}
              solo={solo}
              onSolo={layer => setSolo(solo === layer ? null : layer)}
              onMute={layer => {
                setSolo(null);
                setMuted(all => (solo ? all.filter(each => each !== layer) : all.includes(layer) ? all.filter(each => each !== layer) : [...all, layer]));
              }}
            />
          )}
        </main>
        <aside aria-label="Notes" className="flex w-full shrink-0 flex-col gap-3 px-5 py-4 expanded:w-[340px] expanded:overflow-y-auto expanded:border-l expanded:border-outline-variant">
          {selection && !openNote ? (
            <NoteForm
              key="new"
              title="New note"
              selection={selection}
              onSave={(tags, text) => setOpenNote(makeNote(selection, tags, text).id)}
              onCancel={clear}
            />
          ) : (
            <p className="text-body-medium text-on-surface-variant">
              Drag across the sound to mark a stretch. Or play it and press <strong className="font-medium text-on-surface">M</strong> when you hear something wrong.
            </p>
          )}
          {here.map((note, i) =>
            note.id === openNote ? (
              <NoteForm
                key={note.id}
                title={`Note ${i + 1}`}
                note={note}
                selection={{ layer: note.layer, from: selection?.from ?? note.from, to: selection?.to ?? note.to }}
                onSave={(tags, text) => {
                  const range = { from: selection?.from ?? note.from, to: selection?.to ?? note.to };
                  void write({ ...note, ...range, tags, text, sounds: soundsAt(take, note.layer, range.from, lengths) });
                  clear();
                }}
                onCancel={clear}
                onStatus={status => {
                  void write({ ...note, status });
                  clear();
                }}
              />
            ) : (
              <NoteCard key={note.id} number={i + 1} note={note} onOpen={() => open(note)} />
            ),
          )}
        </aside>
      </div>

      <footer className="sticky bottom-0 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-outline-variant bg-surface-container px-5 py-3">
        <div className="flex items-center gap-2">
          <IconButton icon="skip_previous" label="Back to the start" onClick={() => desk.seek(desk.loop?.from ?? 0)} disabled={!stems} />
          <IconButton
            variant="filled"
            icon={playing ? 'pause' : 'play_arrow'}
            label={playing ? 'Pause (Space)' : 'Play (Space)'}
            onClick={() => (playing ? desk.pause() : desk.play())}
            disabled={!stems}
          />
          <IconButton icon="repeat" label="Repeat what’s marked" aria-pressed={looping} onClick={() => setLooping(!looping)} />
          <Time playing={playing} total={take.seconds} />
        </div>
        <Button variant="tonal" icon="add_comment" disabled={!playing} onClick={markNow}>
          Mark what I just heard (M)
        </Button>
        <label className="flex items-center gap-3 text-body-medium text-on-surface-variant">
          <Icon name="headphones" size={20} />
          <span className="sr-only">Listening volume</span>
          <input type="range" min={0} max={1} step={0.01} value={volume} onChange={event => setVolume(Number(event.target.value))} className={cn(styles.slider, 'w-28')} title="Only here. The street keeps its own volume." />
        </label>
        {volume !== 0.25 && (
          <Button variant="text" onClick={() => setVolume(0.25)}>
            As quiet as the street
          </Button>
        )}
        {changed && (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="text" onClick={() => setMix(savedMix as Mix)}>
              Undo changes
            </Button>
            <Button onClick={useMix}>Use on the street</Button>
          </div>
        )}
        {saving && (
          <p role="alert" className="w-full text-body-medium text-error">
            {saving}
          </p>
        )}
      </footer>
    </div>
  );
}

const inView = (at: number, view: Range) => at >= view.from && at <= view.to;
/** Without the settings that change nothing, so a slider put back where it was isn't a change. */
const tidy = (mix: Mix) =>
  Object.entries(mix).map(([scene, layers]) =>
    [scene, ...Object.entries(layers).flatMap(([layer, { level = 0, tone = 100 }]) => (level || tone !== 100 ? [`${layer} ${level} ${tone}`] : [])).sort()],
  );

function Choice({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className="state-layer h-8 cursor-pointer rounded-sm border border-outline-variant px-3 text-label-large text-on-surface-variant aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Runs on every frame while the take plays, and once when it stops. */
function useFrames(playing: boolean, draw: () => void) {
  const latest = useRef(draw);
  latest.current = draw;
  useEffect(() => {
    let frame = 0;
    const next = () => {
      latest.current();
      frame = requestAnimationFrame(next);
    };
    next();
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}

function Time({ playing, total }: { playing: boolean; total: number }) {
  const text = useRef<HTMLSpanElement>(null);
  useFrames(playing, () => {
    const now = clock(soundDesk().time(), 1);
    if (text.current && text.current.textContent !== now) text.current.textContent = now;
  });
  return (
    <p className="ml-1 text-title-medium tabular-nums">
      <span ref={text} className="inline-block min-w-14">0:00.0</span>
      <span className="text-body-medium text-on-surface-variant"> of {clock(total, 0)}</span>
    </p>
  );
}

type TimelineProps = {
  take: (typeof TAKES)[number];
  stems: ReadyTake;
  view: Range;
  look: (range: Range) => void;
  picture: 'wave' | 'pitch';
  notes: SoundNote[];
  openNote: string | null;
  onNote: (note: SoundNote) => void;
  selection: Selection | null;
  onSelect: (selection: Selection | null) => void;
  playing: boolean;
  heard: (layer: Layer) => boolean;
  shapes: Partial<Record<Layer, Shape>>;
  onShape: (layer: Layer, shape: Shape) => void;
  solo: Layer | null;
  onSolo: (layer: Layer) => void;
  onMute: (layer: Layer) => void;
};

function Timeline({ take, stems, view, look, picture, notes, openNote, onNote, selection, onSelect, playing, heard, shapes, onShape, solo, onSolo, onMute }: TimelineProps) {
  const desk = soundDesk();
  const track = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [room, setRoom] = useState(0);
  const length = view.to - view.from;
  const place = (at: number) => `${((at - view.from) / length) * 100}%`;

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.round(entry!.contentRect.width)));
    watch.observe(track.current!);
    const around = track.current!.closest('main')!;
    const fill = new ResizeObserver(() => setRoom(around.clientHeight));
    fill.observe(around);
    return () => {
      watch.disconnect();
      fill.disconnect();
    };
  }, []);

  const last = useRef(0);
  useFrames(playing, () => {
    const now = desk.time();
    if (head.current) {
      head.current.style.left = place(now);
      head.current.style.visibility = inView(now, view) ? 'visible' : 'hidden';
    }
    // The picture turns its page when the sound reaches the edge, unless you've scrolled away from it.
    if (playing && now > view.to && last.current <= view.to && last.current >= view.from && !desk.loop) look({ from: now, to: now + length });
    last.current = now;
  });

  // A scroll gesture has to be stopped from moving the page, which React's own handler can't do.
  const wheel = useRef<(event: WheelEvent) => void>(() => {});
  wheel.current = event => {
    const box = track.current!.getBoundingClientRect();
    const at = view.from + ((event.clientX - box.left) / box.width) * length;
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const by = Math.exp(event.deltaY * 0.01);
      look({ from: at - (at - view.from) * by, to: at + (view.to - at) * by });
    } else {
      const aside = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (Math.abs(aside) <= Math.abs(event.shiftKey ? 0 : event.deltaY)) return;
      event.preventDefault();
      look({ from: view.from + (aside / box.width) * length, to: view.to + (aside / box.width) * length });
    }
  };
  useEffect(() => {
    const element = track.current!;
    const onWheel = (event: WheelEvent) => wheel.current(event);
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  const timeAt = (x: number) => {
    const box = track.current!.getBoundingClientRect();
    return Math.max(0, Math.min(take.seconds, view.from + ((x - box.left) / box.width) * length));
  };
  const drag = useRef<{ x: number; at: number; layer: Layer | 'mix'; moved: boolean } | null>(null);
  const marks = (layer: Layer | 'mix') => ({
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, at: timeAt(event.clientX), layer, moved: false };
    },
    onPointerMove: (event: React.PointerEvent) => {
      const from = drag.current;
      if (!from || (!from.moved && Math.abs(event.clientX - from.x) < 4)) return;
      from.moved = true;
      const now = timeAt(event.clientX);
      onSelect({ layer, from: Math.min(from.at, now), to: Math.max(from.at, now) });
    },
    onPointerUp: () => {
      const from = drag.current;
      drag.current = null;
      if (!from || from.moved) return;
      onSelect(null);
      desk.loop = null;
      desk.seek(from.at);
    },
    onPointerCancel: () => {
      drag.current = null;
    },
  });

  const steps = [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10, 15, 30];
  const step = steps.find(each => (each / length) * width >= 64) ?? 30;
  const ticks = Array.from({ length: Math.ceil(length / step) + 1 }, (_, i) => (Math.ceil(view.from / step) + i) * step).filter(at => at <= view.to);
  // Beside the notes the layers share the height there is. Stacked on a small screen they set it.
  const beside = window.matchMedia('(min-width: 840px)').matches;
  const height = beside ? Math.max(112, Math.min(320, Math.floor((room - 76) / take.layers.length) - 8)) : 112;

  return (
    <div className="grid grid-cols-1 gap-x-4 pb-5 medium:grid-cols-[176px_minmax(0,1fr)]">
      {/* Everything on the right shares one clock, so what's marked and the moving line run down through every layer. */}
      <div className="hidden pt-14 medium:block">
        {take.layers.map(layer => (
          <div key={layer} style={{ height }} className="mb-2">
            <LayerControls layer={layer} shape={shapes[layer]} heard={heard(layer)} alone={solo === layer} onlyOne={take.layers.length === 1} onShape={onShape} onSolo={onSolo} onMute={onMute} />
          </div>
        ))}
      </div>
      <div ref={track} className="relative min-w-0">
        <div {...marks('mix')} className={cn(styles.lane, 'relative h-7 cursor-text overflow-hidden border-b border-outline-variant')} title="Drag to mark every layer">
          {ticks.map(at => (
            <span key={at} className="pointer-events-none absolute bottom-0 h-full border-l border-outline-variant pl-1 text-label-small text-on-surface-variant tabular-nums" style={{ left: place(at) }}>
              {clock(at, step >= 1 ? 0 : step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3)}
            </span>
          ))}
        </div>
        <div className="relative h-7 overflow-hidden">
          {notes.map((note, i) =>
            note.to < view.from || note.from > view.to ? null : (
              <span key={note.id} className="absolute top-1" style={{ left: `clamp(0px, ${place((note.from + note.to) / 2)} - 10px, 100% - 20px)` }}>
              <button
                type="button"
                aria-label={`Note ${i + 1}, ${span(note)}`}
                aria-pressed={note.id === openNote}
                onClick={() => onNote(note)}
                className={cn(
                  'state-layer grid size-5 cursor-pointer place-items-center rounded-full text-label-small',
                  note.status === 'done' ? 'bg-surface-container-highest text-on-surface-variant' : 'bg-primary text-on-primary',
                )}
              >
                {i + 1}
              </button>
              </span>
            ),
          )}
        </div>
        {take.layers.map(layer => (
          <div key={layer}>
            <div className="medium:hidden">
              <LayerControls layer={layer} shape={shapes[layer]} heard={heard(layer)} alone={solo === layer} onlyOne={take.layers.length === 1} onShape={onShape} onSolo={onSolo} onMute={onMute} />
            </div>
            <div {...marks(layer)} style={{ height }} className={cn(styles.lane, 'relative mb-2 cursor-text overflow-hidden rounded-sm bg-surface-container-low')}>
              <Lane shown={stems.shown.get(layer)} view={view} width={width} height={height} picture={picture} color={COLORS[layer]} level={shapes[layer]?.level ?? 0} faint={!heard(layer)} />
              {take.clips
                .filter(clip => clip.layer === layer && clip.at < view.to && clip.at + clip.seconds > view.from)
                .map((clip, i, all) => (
                  <span key={clip.at} className="pointer-events-none absolute top-1 truncate rounded-xs bg-surface/70 px-1 text-label-small text-on-surface-variant" // As far as the next sound's name, so they never overlap.
                    style={{ left: `max(4px, ${place(clip.at)})`, maxWidth: `${(((all[i + 1]?.at ?? view.to) - Math.max(view.from, clip.at)) / length) * 100}%` }}>
                    {clip.label}
                  </span>
                ))}
              {notes.map(note =>
                note.id !== openNote && note.status === 'open' && (note.layer === layer || note.layer === 'mix') ? (
                  <span key={note.id} className="pointer-events-none absolute inset-y-0 min-w-px bg-primary/20" style={{ left: place(note.from), width: `${((note.to - note.from) / length) * 100}%` }} />
                ) : null,
              )}
              {selection && (selection.layer === layer || selection.layer === 'mix') && (
                <span className="pointer-events-none absolute inset-y-0 min-w-px bg-primary/30" style={{ left: place(selection.from), width: `${((selection.to - selection.from) / length) * 100}%` }} />
              )}
            </div>
          </div>
        ))}
        {selection &&
          (['from', 'to'] as const).map(edge => (
            <div
              key={edge}
              className={cn(styles.edge, 'absolute top-7 bottom-2 w-3 -translate-x-1/2 before:absolute before:inset-y-0 before:left-1/2 before:w-0.5 before:-translate-x-1/2 before:bg-primary')}
              style={{ left: place(selection[edge]), visibility: inView(selection[edge], view) ? 'visible' : 'hidden' }}
              onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
              onPointerMove={event => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const now = timeAt(event.clientX);
                onEdge(edge, now);
              }}
            />
          ))}
        <div ref={head} aria-hidden className="pointer-events-none absolute top-0 bottom-2 w-px bg-on-surface" />
      </div>
    </div>
  );

  function onEdge(edge: 'from' | 'to', now: number) {
    if (!selection) return;
    const next = edge === 'from' ? { from: Math.min(now, selection.to - 0.005) } : { to: Math.max(now, selection.from + 0.005) };
    onSelect({ ...selection, ...next });
  }
}

function Lane({ shown, view, width, height, picture, color, level, faint }: { shown?: Shown; view: Range; width: number; height: number; picture: 'wave' | 'pitch'; color: string; level: number; faint: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!shown || !width || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const surface = canvas.current;
      if (!surface) return;
      const sharp = Math.min(2, window.devicePixelRatio || 1);
      if (surface.width !== width * sharp || surface.height !== height * sharp) {
        surface.width = width * sharp;
        surface.height = height * sharp;
      }
      (picture === 'wave' ? drawWave : drawPitch)(surface, shown, view.from, view.to, level <= -LEVEL_RANGE ? 0 : 10 ** (level / 20), color);
    });
    return () => cancelAnimationFrame(frame);
  }, [shown, view, width, height, picture, color, level]);
  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full" style={{ opacity: faint ? 0.25 : 1 }} />;
}

function LayerControls({ layer, shape, heard, alone, onlyOne, onShape, onSolo, onMute }: { layer: Layer; shape?: Shape; heard: boolean; alone: boolean; onlyOne: boolean; onShape: TimelineProps['onShape']; onSolo: (layer: Layer) => void; onMute: (layer: Layer) => void }) {
  const { level = 0, tone = 100 } = shape ?? {};
  const name = LAYERS[layer].label;
  return (
    <div className="flex h-full flex-col justify-center gap-1 py-1">
      <div className="flex items-center gap-1" title={LAYERS[layer].about}>
        <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[layer] }} />
        <h2 className="mr-auto ml-1 text-title-small">{name}</h2>
        {!onlyOne && (
          <>
            <IconButton icon="hearing" label={`Hear only ${name.toLowerCase()}`} aria-pressed={alone} onClick={() => onSolo(layer)} className="size-8" />
            <IconButton icon={heard ? 'volume_up' : 'volume_off'} label={`${heard ? 'Mute' : 'Unmute'} ${name.toLowerCase()}`} onClick={() => onMute(layer)} className="size-8" />
          </>
        )}
      </div>
      <Slider label="Level" value={level} min={-LEVEL_RANGE} max={LEVEL_RANGE} plain={0} shown={level <= -LEVEL_RANGE ? 'Off' : `${level > 0 ? '+' : ''}${level} dB`} onChange={next => onShape(layer, { level: next })} of={name} />
      <Slider label="Tone" value={tone} min={0} max={100} plain={100} shown={tone >= 100 ? 'Full' : `${tone}%`} onChange={next => onShape(layer, { tone: next })} of={name} />
    </div>
  );
}

function Slider({ label, of, value, min, max, plain, shown, onChange }: { label: string; of: string; value: number; min: number; max: number; plain: number; shown: string; onChange: (value: number) => void }) {
  return (
    <label className="grid grid-cols-[36px_minmax(0,1fr)_44px] items-center gap-2 text-label-medium text-on-surface-variant" title="Double-click to put it back">
      {label}
      <input type="range" aria-label={`${of} ${label.toLowerCase()}`} aria-valuetext={shown} min={min} max={max} value={value} onChange={event => onChange(Number(event.target.value))} onDoubleClick={() => onChange(plain)} className={styles.slider} />
      <span className="text-right tabular-nums">{shown}</span>
    </label>
  );
}

function NoteCard({ number, note, onOpen }: { number: number; note: SoundNote; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="state-layer flex w-full cursor-pointer flex-col gap-1 rounded-md bg-surface-container p-3 text-left">
      <span className="flex items-center gap-2 text-label-medium text-on-surface-variant tabular-nums">
        <span className={cn('grid size-5 shrink-0 place-items-center rounded-full text-label-small', note.status === 'done' ? 'bg-surface-container-highest' : 'bg-primary text-on-primary')}>{number}</span>
        {layerName(note.layer)}, {span(note)}
        {note.status === 'done' && <span className="ml-auto">Done</span>}
      </span>
      {note.tags.length > 0 && <span className="text-title-small">{note.tags.join(', ')}</span>}
      {note.text && <span className="text-body-medium whitespace-pre-wrap">{note.text}</span>}
      {!note.text && !note.tags.length && <span className="text-body-medium text-on-surface-variant">Open it to say what you heard</span>}
      {note.reply && <span className="mt-1 border-l-2 border-outline-variant pl-3 text-body-medium text-on-surface-variant">{note.reply}</span>}
    </button>
  );
}

function NoteForm({ title, note, selection, onSave, onCancel, onStatus }: { title: string; note?: SoundNote; selection: Selection; onSave: (tags: string[], text: string) => void; onCancel: () => void; onStatus?: (status: SoundNote['status']) => void }) {
  const [tags, setTags] = useState(note?.tags ?? []);
  const [text, setText] = useState(note?.text ?? '');
  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        onSave(tags, text);
      }}
      className="flex flex-col gap-3 rounded-lg bg-surface-container-high p-4"
    >
      <div>
        <h2 className="text-title-medium">{title}</h2>
        <p className="text-body-medium text-on-surface-variant tabular-nums">
          {layerName(selection.layer)}, {span(selection)}
        </p>
      </div>
      <div role="group" aria-label="What you heard" className="flex flex-wrap gap-2">
        {TAGS.map(tag => (
          <button
            key={tag}
            type="button"
            aria-pressed={tags.includes(tag)}
            onClick={() => setTags(all => (all.includes(tag) ? all.filter(each => each !== tag) : [...all, tag]))}
            className="state-layer h-8 cursor-pointer rounded-sm border border-outline-variant px-3 text-label-large text-on-surface-variant aria-pressed:border-transparent aria-pressed:bg-secondary-container aria-pressed:text-on-secondary-container"
          >
            {tag}
          </button>
        ))}
      </div>
      <textarea
        aria-label="Note"
        rows={3}
        value={text}
        onChange={event => setText(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) onSave(tags, text);
          if (event.key === 'Escape') onCancel();
        }}
        placeholder="What you hear, or what you’d like instead"
        className="w-full resize-y rounded-xs border border-outline bg-transparent p-3 text-body-large outline-none placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary"
      />
      {note?.reply && <p className="border-l-2 border-outline-variant pl-3 text-body-medium text-on-surface-variant">{note.reply}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit">Save</Button>
        <Button variant="text" onClick={onCancel}>
          {note ? 'Close' : 'Cancel'}
        </Button>
        {note && onStatus && (
          <span className="ml-auto flex">
            <IconButton icon={note.status === 'done' ? 'undo' : 'check'} label={note.status === 'done' ? 'Open again' : 'Mark as done'} onClick={() => onStatus(note.status === 'done' ? 'open' : 'done')} />
            <IconButton icon="delete" label="Remove note" onClick={() => onStatus('removed')} />
          </span>
        )}
      </div>
    </form>
  );
}
