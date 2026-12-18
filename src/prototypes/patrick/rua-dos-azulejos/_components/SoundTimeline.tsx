// A take laid out in time: each track's sound, what's marked, and where it's playing.
import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@/systems/material/components/icon-button';
import { cn } from '@/systems/material/libraries/class-names';
import type { SoundNote } from '../_data/soundNotes';
import { soundDesk, type Range, type ReadyTake } from '../_lib/soundDesk';
import { PARAMS, setting, type SceneMix, type SoundId, type Strip, type Track } from '../_lib/soundMix';
import { drawPitch, drawWave, type Shown } from '../_lib/soundPicture';
import { NAMES, type Take } from '../_lib/soundTake';
import { COLORS, Setting, clock, inView, span, useFrames, type Selection } from './SoundParts';
import { Meter } from './SoundRack';
import styles from './SoundApp.module.css';

type TimelineProps = {
  take: Take;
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
  mix: SceneMix;
  heard: (strip: Strip) => boolean;
  strip: Strip;
  onStrip: (strip: Strip) => void;
  sound: SoundId | null;
  onSound: (sound: SoundId | null) => void;
  solo: Strip | null;
  onSolo: (strip: Strip) => void;
  onMute: (strip: Strip) => void;
};

export function Timeline({ take, stems, view, look, picture, notes, openNote, onNote, selection, onSelect, playing, mix, heard, strip, onStrip, sound, onSound, solo, onSolo, onMute }: TimelineProps) {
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
  const drag = useRef<{ x: number; at: number; layer: Track | 'mix'; moved: boolean } | null>(null);
  const marks = (layer: Track | 'mix') => ({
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
      if (from.layer === 'mix') return;
      const clip = take.clips.find(each => each.track === from.layer && from.at >= each.at && from.at < each.at + each.seconds);
      onStrip(from.layer);
      onSound(clip && clip.track !== 'street' && clip.track !== 'rain' ? (clip.id as SoundId) : null);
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
  const height = beside ? Math.max(88, Math.min(320, Math.floor((room - 72) / take.tracks.length) - 8)) : 96;

  const loudnessOf = (track: Track) => {
    const clips = take.clips.filter(clip => clip.track === track).map(clip => ({ ...clip, dB: track === 'street' || track === 'rain' ? 0 : setting(mix, clip.id as SoundId, 'level') }));
    const level = setting(mix, track, 'level');
    return [level, ...clips.flatMap(clip => (clip.dB ? [clip.at, clip.at + clip.seconds, clip.dB] : []))].join(' ');
  };

  return (
    <div className="grid grid-cols-1 gap-x-4 pb-5 medium:grid-cols-[196px_minmax(0,1fr)]">
      {/* Everything on the right shares one clock, so what's marked and the moving line run down through every layer. */}
      <div className="hidden pt-14 medium:block">
        {take.tracks.map(layer => (
          <div key={layer} style={{ height }} className="mb-2">
            <TrackHead track={layer} chosen={strip === layer} onChoose={() => { onStrip(layer); onSound(null); }} heard={heard(layer)} alone={solo === layer} onlyOne={take.tracks.length === 1} onSolo={onSolo} onMute={onMute} />
          </div>
        ))}
      </div>
      <div ref={track} className="relative min-w-0">
        <div {...marks('mix')} className={cn(styles.lane, 'relative h-7 cursor-text overflow-hidden border-b border-outline-variant')} title="Drag to repeat a stretch">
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
        {take.tracks.map(layer => (
          <div key={layer}>
            <div className="medium:hidden">
              <TrackHead track={layer} chosen={strip === layer} onChoose={() => { onStrip(layer); onSound(null); }} heard={heard(layer)} alone={solo === layer} onlyOne={take.tracks.length === 1} onSolo={onSolo} onMute={onMute} />
            </div>
            <div {...marks(layer)} style={{ height }} className={cn(styles.lane, 'relative mb-2 cursor-text overflow-hidden rounded-sm bg-surface-container-low')}>
              <Lane shown={stems.shown.get(layer)} view={view} width={width} height={height} picture={picture} color={COLORS[layer]} louder={loudnessOf(layer)} faint={!heard(layer)} />
              {take.clips
                .filter(clip => clip.track === layer && clip.at < view.to && clip.at + clip.seconds > view.from)
                .sort((a, b) => a.at - b.at)
                .map((clip, i, all) => (
                  <span
                    key={clip.at}
                    className={cn('pointer-events-none absolute inset-y-0 min-w-px rounded-sm', sound === clip.id && 'bg-on-surface/8 ring-1 ring-on-surface-variant ring-inset')}
                    style={{ left: place(clip.at), width: `${(clip.seconds / length) * 100}%` }}
                  >
                    {/* As far as the next sound's name, so they never overlap. */}
                    <span
                      className="absolute top-1 truncate rounded-xs bg-surface/70 px-1 text-label-small text-on-surface-variant"
                      style={{ left: Math.max(4, 4 + ((view.from - clip.at) / length) * width), maxWidth: Math.max(0, (((all[i + 1]?.at ?? view.to) - Math.max(view.from, clip.at)) / length) * width - 8) }}
                    >
                      {clip.label}
                    </span>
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

function Lane({ shown, view, width, height, picture, color, louder, faint }: { shown?: Shown; view: Range; width: number; height: number; picture: 'wave' | 'pitch'; color: string; louder: string; faint: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!shown || !width || !canvas.current) return;
    const frame = requestAnimationFrame(() => {
      const surface = canvas.current;
      if (!surface) return;
      const [level, ...sounds] = louder.split(' ').map(Number) as [number, ...number[]];
      const gain = (dB: number) => (dB <= PARAMS.level.min ? 0 : 10 ** (dB / 20));
      const gainAt = (at: number) => {
        let each = gain(level);
        for (let i = 0; i < sounds.length; i += 3) if (at >= sounds[i]! && at < sounds[i + 1]!) each *= gain(sounds[i + 2]!);
        return each;
      };
      const sharp = Math.min(2, window.devicePixelRatio || 1);
      if (surface.width !== width * sharp || surface.height !== height * sharp) {
        surface.width = width * sharp;
        surface.height = height * sharp;
      }
      (picture === 'wave' ? drawWave : drawPitch)(surface, shown, view.from, view.to, gainAt, color);
    });
    return () => cancelAnimationFrame(frame);
  }, [shown, view, width, height, picture, color, louder]);
  return <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full transition-opacity" style={{ opacity: faint ? 0.25 : 1 }} />;
}


function TrackHead({ track, chosen, onChoose, heard, alone, onlyOne, onSolo, onMute }: { track: Track; chosen: boolean; onChoose: () => void; heard: boolean; alone: boolean; onlyOne: boolean; onSolo: (strip: Strip) => void; onMute: (strip: Strip) => void }) {
  const name = NAMES[track].label;
  return (
    <div className={cn('flex h-full flex-col justify-center gap-1 rounded-sm px-2 py-1', chosen && 'bg-surface-container-high')}>
      <div className="flex items-center gap-1">
        <button type="button" aria-pressed={chosen} onClick={onChoose} title={NAMES[track].about} className="state-layer mr-auto flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-xs pr-2 text-title-small">
          <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[track] }} />
          <span className="truncate">{name}</span>
        </button>
        {!onlyOne && (
          <>
            <IconButton icon="hearing" label={`Hear only ${name.toLowerCase()}`} aria-pressed={alone} onClick={() => onSolo(track)} className="size-8" />
            <IconButton icon={heard ? 'volume_up' : 'volume_off'} label={`${heard ? 'Mute' : 'Unmute'} ${name.toLowerCase()}`} onClick={() => onMute(track)} className="size-8" />
          </>
        )}
      </div>
      <Setting id={track} param="level" label="Level" of={name} small />
      <Meter strip={track} />
    </div>
  );
}
