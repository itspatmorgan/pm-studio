// The desk where the street's sound is designed. It plays a fixed take of each light through the street's own mix, and
// everyone works on that one mix (_lib/sharedMix.ts): what you move here, what's changed in its file, what visitors hear.
import { callFunction } from '@module/functions';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/systems/material/components/button';
import { Chip } from '@/systems/material/components/chip';
import { Icon } from '@/systems/material/components/icon';
import { IconButton } from '@/systems/material/components/icon-button';
import { Scheme } from '@/systems/material/components/scheme';
import { Slider } from '@/systems/material/components/slider';
import { cn } from '@/systems/material/libraries/class-names';
import { MIX_VERSIONS } from '../_data/mixVersions';
import { SOUND_NOTES, type SoundNote } from '../_data/soundNotes';
import type saveMix from '../_functions/save-sound-mix';
import type saveNote from '../_functions/save-sound-note';
import { sharedMix, useSharedMix } from '../_lib/sharedMix';
import { soundDesk, type Range, type ReadyTake } from '../_lib/soundDesk';
import type { Mix, SoundId, Strip, Track } from '../_lib/soundMix';
import { measure } from '../_lib/soundPicture';
import { TAKES, prepare, soundsAt, urlOf, withRain } from '../_lib/soundTake';
import meta from '../meta.json';
import { NoteCard, NoteForm, Versions } from './SoundPanel';
import { Choice, MixScene, clock, inView, useFrames, type Selection } from './SoundParts';
import { Rack } from './SoundRack';
import { Timeline } from './SoundTimeline';
import styles from './SoundApp.module.css';

/** Someone marking what they just heard is this far behind it, at most. */
const REACTION = 1.5;
const CLOSEST = 0.02;
type Panel = 'versions' | 'notes';

export function SoundApp({ trying = false }: { /** Nothing’s kept, and the notes we work from stay out of it. */ trying?: boolean }) {
  sharedMix.trying = trying;
  const desk = soundDesk();
  const shared = useSharedMix();
  const [takeId, setTakeId] = useState<keyof Mix>('golden');
  const [raining, setRaining] = useState(false);
  const dry = TAKES.find(each => each.id === takeId)!;
  const take = useMemo(() => (raining ? withRain(dry) : dry), [dry, raining]);
  const canRain = withRain(dry) !== dry;
  const [ready, setReady] = useState<ReadyTake | null>(null);
  const [problem, setProblem] = useState('');
  const [view, setView] = useState<Range>({ from: 0, to: take.seconds });
  const [picture, setPicture] = useState<'wave' | 'pitch'>('wave');
  const [playing, setPlaying] = useState(desk.playing);
  const [looping, setLooping] = useState(true);
  const [solo, setSolo] = useState<Strip | null>(null);
  const [muted, setMuted] = useState<Strip[]>([]);
  const [volume, setVolume] = useState(0.6);
  const [strip, setStrip] = useState<Strip>('street');
  const [sound, setSound] = useState<SoundId | null>(null);
  const [comparing, setComparing] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [notes, setNotes] = useState<SoundNote[]>(SOUND_NOTES);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const [message, setMessage] = useState('');

  // Answers written into the note files arrive as they're saved.
  useEffect(() => setNotes(SOUND_NOTES), [SOUND_NOTES]);

  useEffect(() => {
    desk.stay();
    desk.onChange = () => setPlaying(desk.playing);
    return () => desk.leave();
  }, [desk]);

  // In case the file changed while this window was out of sight.
  useEffect(() => {
    window.addEventListener('focus', sharedMix.sync);
    return () => window.removeEventListener('focus', sharedMix.sync);
  }, []);

  useEffect(() => {
    let current = true;
    const key = [takeId, ...take.clips.map(clip => `${urlOf(clip.id)}@${clip.at}`)].join(' ');
    const use = (made: ReadyTake) => {
      if (!current) return;
      desk.ready.delete(key);
      desk.ready.set(key, made);
      for (const old of desk.ready.keys()) if (desk.ready.size > 2) desk.ready.delete(old);
      desk.use(made.parts, take);
      setReady(made);
    };
    setProblem('');
    const known = desk.ready.get(key);
    if (known) use(known);
    else {
      setReady(null);
      prepare(take, desk.load).then(
        parts => use({ parts, shown: new Map(take.tracks.map(track => [track, measure(parts.filter(part => part.clip.track === track), take.seconds)])) }),
        () => current && setProblem('The recordings didn’t load. Reload to try again.'),
      );
    }
    return () => {
      current = false;
    };
  }, [desk, take, takeId]);

  const earlier = MIX_VERSIONS.find(version => version.id === comparing);
  const mix = (earlier?.mix ?? shared.mix)[takeId] ?? {};
  const heard = (each: Strip) => (solo ? solo === each : !muted.includes(each));
  useEffect(() => {
    // Alone, a track keeps its own reverb. The reverb alone is everyone's, without the tracks themselves.
    desk.shape(mix, each => {
      if (each === 'reverb' || each === 'all') return { dry: true, wet: true };
      if (solo === 'reverb') return { dry: false, wet: true };
      return { dry: heard(each), wet: heard(each) };
    });
  }, [desk, mix, solo, muted, ready]);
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

  const clear = () => {
    setSelection(null);
    setOpenNote(null);
    setWriting(false);
  };
  const chooseTake = (id: string) => {
    if (id === takeId) return;
    const next = TAKES.find(each => each.id === id)!;
    desk.pause();
    setTakeId(next.id);
    setView({ from: 0, to: next.seconds });
    clear();
    setSolo(null);
    setSound(null);
    if (!next.strips.includes(strip)) setStrip(next.strips[0]!);
  };
  const toggleRain = () => {
    desk.pause();
    setRaining(!raining);
    clear();
    if (raining) {
      if (solo === 'rain') setSolo(null);
      setMuted(all => all.filter(each => each !== 'rain'));
      if (strip === 'rain') setStrip('street');
    }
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
    try {
      await callFunction<typeof saveNote>(meta, 'save-sound-note', note);
    } catch (error) {
      setMessage(error instanceof Error ? `That note wasn’t saved. ${error.message}` : 'That note wasn’t saved.');
    }
  };
  const makeNote = ({ layer, ...range }: Selection, tags: string[], text: string) => {
    const note: SoundNote = {
      id: `note-${Date.now()}`, take: takeId, layer, ...range, tags, text, status: 'open', reply: '',
      sounds: soundsAt(take, layer, range.from, ready?.parts ?? []),
    };
    void write(note);
    return note;
  };
  /** A stretch that's marked gets a note to fill in. Otherwise it's kept on what was just heard, without stopping. */
  const addNote = () => {
    if (selection) {
      setPanel('notes');
      setOpenNote(null);
      setWriting(true);
    } else if (desk.playing) {
      const now = desk.time();
      const start = Math.max(0, now - REACTION);
      makeNote({ layer: (take.tracks as Strip[]).includes(solo ?? 'all') ? (solo as Track) : 'mix', from: start, to: Math.max(now, start + 0.05) }, [], '');
      setMessage(`Noted at ${clock(now)}.`);
    }
  };
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(''), 5000);
    return () => window.clearTimeout(timer);
  }, [message]);

  const keep = async (name: string) => {
    try {
      await callFunction<typeof saveMix>(meta, 'save-sound-mix', { ...shared.mix, version: { id: `mix-${Date.now()}`, name } });
    } catch (error) {
      setMessage(error instanceof Error ? `That version wasn’t kept. ${error.message}` : 'That version wasn’t kept.');
    }
  };
  const [compareWith, setCompareWith] = useState<string | null>(null);
  // The last one compared, or the oldest, which is the street before any mixing.
  const other = MIX_VERSIONS.find(version => version.id === compareWith) ?? MIX_VERSIONS.at(-1);
  const compare = (id = other?.id) => {
    if (!id) return;
    setCompareWith(id);
    setComparing(comparing === id ? null : id);
  };

  const keys = useRef<(event: KeyboardEvent) => void>(() => {});
  keys.current = event => {
    const on = event.target as HTMLElement;
    if (on.closest('textarea, input:not([type=range])')) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
      if (!comparing) event.shiftKey ? sharedMix.redo() : sharedMix.undo();
      event.preventDefault();
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const step = event.shiftKey ? 5 : 1;
    const key = event.key.toLowerCase();
    if (key === ' ' && !on.closest('button:not([role=slider])')) desk.playing ? desk.pause() : desk.play();
    else if (key === 'm' && !trying) addNote();
    else if (key === 'b') compare();
    else if (key === 'escape' && (selection || openNote || writing)) clear();
    else if (key === 'arrowleft' && !on.closest('input, [role=slider]')) desk.seek(desk.time() - step);
    else if (key === 'arrowright' && !on.closest('input, [role=slider]')) desk.seek(desk.time() + step);
    else return;
    event.preventDefault();
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const open = (note: SoundNote) => {
    if (openNote === note.id) return clear();
    setPanel('notes');
    setWriting(false);
    setOpenNote(note.id);
    setSelection({ layer: note.layer, from: note.from, to: note.to });
    const around = Math.max(1, (note.to - note.from) * 1.5);
    look({ from: note.from - around, to: note.to + around });
    if (!desk.playing) desk.seek(note.from);
  };

  const here = notes.filter(note => note.take === takeId && note.status !== 'removed').sort((a, b) => a.from - b.from);
  const waiting = here.filter(note => note.status === 'open').length;
  const scene = useMemo(
    () => ({
      scene: takeId,
      mix,
      set: (id: Strip | SoundId, param: Parameters<typeof sharedMix.set>[2], value: number) => sharedMix.set(takeId, id, param, value),
      arrived: shared.arrived,
      locked: Boolean(comparing),
    }),
    [takeId, mix, shared.arrived, comparing],
  );

  return (
    <MixScene.Provider value={scene}>
      {/* Dark, as a room for listening, in both modes: the pictures of the sound read best against it. */}
      <Scheme mode="dark">
      <div className={cn(styles.root, 'flex min-h-dvh flex-col expanded:h-dvh')}>
        <header className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 pt-4 pb-3">
          <h1 className="text-title-large">Sound Design</h1>
          <Choice label="Light" options={TAKES} value={takeId} onChange={chooseTake} />
          {canRain && (
            <Chip selected={raining} onClick={toggleRain} title="The same take while it rains: the rain, and the street quieter under it">
              Rain
            </Chip>
          )}
          <div className="ml-auto flex items-center">
            <IconButton icon="undo" label="Undo" onClick={sharedMix.undo} disabled={!shared.undo || Boolean(comparing)} />
            <IconButton icon="redo" label="Redo" onClick={sharedMix.redo} disabled={!shared.redo || Boolean(comparing)} />
            <span aria-hidden className="mx-2 h-6 border-l border-outline-variant" />
            <IconButton icon="graphic_eq" label="Show pitch" aria-pressed={picture === 'pitch'} onClick={() => setPicture(picture === 'pitch' ? 'wave' : 'pitch')} />
            <IconButton icon="zoom_out" label="Zoom out" onClick={() => zoom(2)} disabled={view.to - view.from >= take.seconds} />
            <IconButton icon="zoom_in" label="Zoom in" onClick={() => zoom(0.5)} disabled={view.to - view.from <= CLOSEST} />
            <IconButton icon="fit_width" label="Show the whole take" onClick={() => look({ from: 0, to: take.seconds })} />
            {!trying && <>
            <span aria-hidden className="mx-2 h-6 border-l border-outline-variant" />
            <IconButton icon="history" label="Versions" aria-pressed={panel === 'versions'} onClick={() => setPanel(panel === 'versions' ? null : 'versions')} />
            <span className="relative">
              <IconButton icon="comment" label={waiting ? `Notes, ${waiting} open` : 'Notes'} aria-pressed={panel === 'notes'} onClick={() => setPanel(panel === 'notes' ? null : 'notes')} />
              {waiting > 0 && <span aria-hidden className="pointer-events-none absolute top-0.5 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-label-small text-on-primary">{waiting}</span>}
            </span>
            </>}
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col expanded:flex-row">
          <div className="flex min-w-0 flex-1 flex-col">
            <main className="flex min-h-0 flex-1 flex-col px-5 expanded:overflow-y-auto">
              {problem ? (
                <p role="alert" className="py-16 text-center text-body-large">{problem}</p>
              ) : !ready ? (
                <p role="status" className="py-16 text-center text-body-large text-on-surface-variant">Getting the street ready…</p>
              ) : (
                <Timeline
                  take={take}
                  stems={ready}
                  view={view}
                  look={look}
                  picture={picture}
                  notes={trying ? [] : here}
                  openNote={openNote}
                  onNote={open}
                  selection={selection}
                  onSelect={next => {
                    setOpenNote(null);
                    setSelection(next);
                    if (!next) setWriting(false);
                  }}
                  playing={playing}
                  mix={mix}
                  heard={heard}
                  strip={strip}
                  onStrip={setStrip}
                  sound={sound}
                  onSound={setSound}
                  solo={solo}
                  onSolo={each => setSolo(solo === each ? null : each)}
                  onMute={each => {
                    setSolo(null);
                    setMuted(all => (solo ? all.filter(other => other !== each) : all.includes(each) ? all.filter(other => other !== each) : [...all, each]));
                  }}
                />
              )}
            </main>
            <Rack take={take} strip={strip} onStrip={setStrip} sound={sound} onSound={setSound} />
          </div>
          {panel && (
            <aside aria-label={panel === 'notes' ? 'Notes' : 'Versions'} className="flex w-full shrink-0 flex-col gap-3 border-outline-variant px-5 py-3 expanded:w-[320px] expanded:overflow-y-auto expanded:border-l">
              <div className="flex items-center justify-between">
                <h2 className="text-title-medium">{panel === 'notes' ? 'Notes' : 'Versions'}</h2>
                <IconButton icon="close" label="Close" onClick={() => setPanel(null)} className="-mr-2" />
              </div>
              {panel === 'versions' ? (
                <Versions versions={MIX_VERSIONS} scene={takeId} sceneName={take.label} comparing={comparing} onCompare={compare} onUse={version => {
                  setComparing(null);
                  sharedMix.take(version.mix, takeId);
                }} onKeep={keep} />
              ) : (
                <>
                  {selection && writing && !openNote ? (
                    <NoteForm
                      key="new"
                      title="New note"
                      selection={selection}
                      onSave={(tags, text) => {
                        setWriting(false);
                        setOpenNote(makeNote(selection, tags, text).id);
                      }}
                      onCancel={clear}
                    />
                  ) : (
                    <p className="text-body-medium text-on-surface-variant">
                      Press <strong className="font-medium text-on-surface">M</strong> to note what you just heard, or drag across the sound first to note a stretch.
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
                          void write({ ...note, ...range, tags, text, sounds: soundsAt(take, note.layer, range.from, ready?.parts ?? []) });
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
                </>
              )}
            </aside>
          )}
        </div>

        <footer className="sticky bottom-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-outline-variant bg-surface-container px-5 py-3">
          <div className="flex items-center gap-2">
            <IconButton icon="skip_previous" label="Back to the start" onClick={() => desk.seek(desk.loop?.from ?? 0)} disabled={!ready} />
            <IconButton
              variant="filled"
              icon={playing ? 'pause' : 'play_arrow'}
              label={playing ? 'Pause (Space)' : 'Play (Space)'}
              onClick={() => (playing ? desk.pause() : desk.play())}
              disabled={!ready}
            />
            <IconButton icon="repeat" label="Repeat what’s marked" aria-pressed={looping} onClick={() => setLooping(!looping)} />
            {!trying && <IconButton icon="add_comment" label={selection ? 'Note this stretch (M)' : 'Note what I just heard (M)'} onClick={addNote} disabled={!playing && !selection} />}
            <Time playing={playing} total={take.seconds} />
          </div>
          <label className="flex items-center gap-3 text-body-medium text-on-surface-variant">
            <Icon name="headphones" size={20} />
            <span className="sr-only">Listening volume</span>
            <Slider size="compact" step={0.01} value={volume} onChange={event => setVolume(Number(event.target.value))} title="Only here. The street keeps its own volume." />
          </label>
          {volume !== 0.25 && (
            <Button variant="text" onClick={() => setVolume(0.25)}>
              As quiet as the street
            </Button>
          )}
          <div className="ml-auto flex items-center gap-4">
            <p role="status" className={cn('text-body-medium text-on-surface-variant', shared.status === 'unsaved' && 'text-error')}>
              {message || (shared.status === 'saving' ? 'Saving…' : shared.status === 'unsaved' ? `Not saved. ${shared.problem}` : shared.arrived.size ? 'The mix just changed' : trying ? '' : 'Saved')}
            </p>
            {other && (
              <Button variant={comparing ? 'filled' : 'tonal'} aria-pressed={Boolean(comparing)} onClick={() => compare()} title="Switch between the two as it plays (B)">
                {comparing ? `Hearing ${other.name}` : `Compare with ${other.name}`}
              </Button>
            )}
          </div>
        </footer>
      </div>
      </Scheme>
    </MixScene.Provider>
  );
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
