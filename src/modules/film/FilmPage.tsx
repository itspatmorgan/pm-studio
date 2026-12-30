// A film, playing from its script. What's set here shows at once and nothing is rendered. Each part of the page is for one thing: the
// stage shows it, the timeline says when everything happens, and the panel beside them is how it's set and what's been said.
// It's built like a visual's page (#studio/ui, Stage), so the two read as a family.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, Undo03Icon, Redo03Icon, Note01Icon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons';
import { Button, Kbd, Textarea } from '#studio/components';
import { artifactLabel, canChangePrototype, readSource, useMe } from '#studio/data';
import { cn } from '#studio/runtime';
import { StageHeader, stagePill, stageSheet, stageSheetField, StageTip, useRemembered, useSize } from '#studio/ui';
import { sameSetting, settingOf } from './dials.ts';
import { Directing } from './directing.ts';
import { type Note, parseFilm } from './film.ts';
import { FilmSettings } from './FilmSettings';
import { FilmStage, type Live, useLive } from './FilmStage';
import type { LoadedFilm } from './load';
import { FilmTimeline } from './FilmTimeline';

const FRAME = 1 / 30;
const SIZES: Record<string, { width: number; height: number }> = { wide: { width: 1920, height: 1080 }, screen: { width: 1920, height: 1200 }, square: { width: 1080, height: 1080 }, tall: { width: 1080, height: 1920 } };
// The room around the film and for the button under it, the same as a visual's.
const PAD_X = 24;
const PAD_Y = 28;
const PILL = 28;
/** Narrower than this, the panel opens over the film rather than beside it. */
const BESIDE = 860;

export default function FilmPage({ proto, item, film }: LoadedFilm) {
  const me = useMe();
  const [live, setLive] = useState<Live | null>(null);
  const [directing, setDirecting] = useState<Directing | null>(null);
  const edit = film && [...item.path.split('/').slice(0, -1), film.edit].join('/');
  const title = artifactLabel(item.path, proto);

  useEffect(() => {
    if (!live || !edit || !film) return setDirecting(null);
    const next = new Directing(live, proto, item.path, film);
    setDirecting(next);
    // Whoever makes the film answers its notes in this file.
    const changed = async (file: { contributor: string; prototype: string; path: string }) => {
      if (file.contributor !== proto.contributorKey || file.prototype !== proto.id || file.path !== item.path) return;
      const read = parseFilm((await readSource(proto, item.path)).content);
      if (read) next.read(read);
    };
    import.meta.hot?.on('studio:file', changed);
    return () => {
      import.meta.hot?.off('studio:file', changed);
      next.close();
    };
    // Not `film`: it's read again after each save, and `changed` hands that on.
  }, [live, edit, proto.contributorKey, proto.id, item.path]);

  const [page, room] = useSize<HTMLElement>();
  const beside = room.width >= BESIDE;
  const [open, setOpen] = useRemembered('film:settings', true);
  const [over, setOver] = useState(false);
  const shown = beside ? open : over;
  const show = beside ? setOpen : setOver;

  const missing = !film || !edit ? 'This film needs the folder of its edit. Open its source to fix it.' : !import.meta.env.DEV ? 'This film plays from its footage, in the studio on the computer that has it.' : undefined;
  const size = SIZES[edit?.split('/').at(-1) ?? 'wide']!;
  const editable = canChangePrototype(proto, me);
  const desk = live && directing ? { live, directing, editable } : undefined;
  return (
    <main ref={page} data-full-bleed='' className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <div className='relative flex min-h-0 flex-1'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <StageHeader title={title} about={<About size={size} desk={desk} />}>
            {desk && <Steps {...desk} />}
            {desk && !shown && (
              <StageTip label='Show settings'>
                <Button variant='ghost' size='icon-sm' aria-label='Show settings' onClick={() => show(true)}>
                  <HugeiconsIcon icon={SlidersHorizontalIcon} />
                </Button>
              </StageTip>
            )}
          </StageHeader>
          {missing ? <Said>{missing}</Said> : <Stage size={size} folder={`prototypes/${proto.contributorKey}/${proto.id}/${edit}`} title={title} onLive={setLive} desk={desk} />}
        </div>
        {desk && shown && <FilmSettings {...desk} over={!beside} onClose={() => show(false)} />}
      </div>
      {desk && <FilmTimeline {...desk} />}
      {desk && <Keys {...desk} />}
    </main>
  );
}

export type Desk = { live: Live; directing: Directing; editable: boolean };

const Said = ({ children }: { children: string }) => <p className='m-auto max-w-md p-8 text-center text-sm text-balance text-muted-foreground'>{children}</p>;

/** Its size, how long it runs, and which of the settings kept is the one showing. */
function About({ size, desk }: { size: { width: number; height: number }; desk?: Desk }) {
  return (
    <p className='truncate'>
      {size.width}×{size.height}
      {desk && <SetAs {...desk} />}
    </p>
  );
}
function SetAs({ live, directing }: Desk) {
  const length = useLive(live, state => state.length);
  const dials = useLive(live, state => state.dials);
  const { film, saving } = useSyncExternalStore(directing.subscribe, directing.now);
  const now = dials && settingOf(dials);
  const as = now && film.kept.find(({ set }) => sameSetting(now, set))?.name;
  return (
    <>
      {length > 0 && <>&nbsp;·&nbsp;{length.toFixed(1)}s</>}
      {as && <>&nbsp;·&nbsp;{as}</>}
      {saving === 'failed' && <span role='status' className='text-destructive'>&nbsp;·&nbsp;Not saved yet</span>}
    </>
  );
}

function Steps({ directing, editable }: Desk) {
  const { canUndo, canRedo } = useSyncExternalStore(directing.subscribe, directing.now);
  if (!editable) return null;
  return (
    <>
      <StageTip label='Undo' keys='⌘Z'>
        <Button variant='ghost' size='icon-sm' aria-label='Undo' disabled={!canUndo} onClick={directing.undo}>
          <HugeiconsIcon icon={Undo03Icon} />
        </Button>
      </StageTip>
      <StageTip label='Redo' keys='⇧⌘Z'>
        <Button variant='ghost' size='icon-sm' aria-label='Redo' disabled={!canRedo} onClick={directing.redo}>
          <HugeiconsIcon icon={Redo03Icon} />
        </Button>
      </StageTip>
    </>
  );
}

function Keys({ live, directing, editable }: Desk) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (on.closest('input, textarea, [contenteditable], [role=dialog], [role=menu]')) return;
      const step = { ArrowLeft: -FRAME, ArrowRight: FRAME }[e.key];
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && editable) {
        if (e.shiftKey) directing.redo();
        else directing.undo();
      } else if (e.metaKey || e.ctrlKey || e.altKey) return;
      else if (e.key === ' ' && !on.closest('button, a, [role=separator]')) {
        if (live.state().playing) live.pause();
        else live.play();
      } else if (step && !on.closest('[role=slider]:not([data-scrub]), [role=separator]')) {
        live.pause();
        live.seek(live.state().at + step * (e.shiftKey ? 10 : 1));
      } else return;
      e.preventDefault();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [live, directing, editable]);
  return null;
}

/** The film as large as the room left for it, in its own shape. */
function Stage({ size, folder, title, onLive, desk }: { size: { width: number; height: number }; folder: string; title: string; onLive(live: Live | null): void; desk?: Desk }) {
  const [stage, room] = useSize<HTMLDivElement>();
  const scale = Math.max(0, Math.min((room.width - PAD_X * 2) / size.width, (room.height - PAD_Y * 2 - PILL) / size.height));
  return (
    <div ref={stage} className='relative flex min-h-[200px] flex-1 items-center justify-center' style={{ paddingBottom: PILL }}>
      <div className='relative shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/[0.07]' style={{ width: size.width * scale, height: size.height * scale }}>
        {room.width > 0 && <FilmStage key={folder} folder={folder} label={title} onLive={onLive} />}
        {desk && <Opening {...desk} />}
      </div>
      {desk && <NotePill {...desk} />}
    </div>
  );
}

/** Until there's a picture, why there isn't. */
function Opening({ live }: Desk) {
  const ready = useLive(live, state => state.ready);
  const problem = useLive(live, state => state.problem);
  if (ready && !problem) return null;
  if (ready) return <p role='alert' className='absolute inset-x-3 bottom-3 w-fit rounded-md bg-background px-2.5 py-1.5 text-xs text-destructive shadow-sm'>{problem}</p>;
  return (
    <div className='absolute inset-0 grid bg-background'>
      <Said>{problem ?? 'Opening the film…'}</Said>
    </div>
  );
}

/** Says something about the moment that's showing, or shows what's been said about it. */
function NotePill({ live, directing, editable }: Desk) {
  const { film } = useSyncExternalStore(directing.subscribe, directing.now);
  const [about, setAbout] = useState<number | null>(null);
  const ready = useLive(live, state => state.ready);
  const playing = useLive(live, state => state.playing);
  const here = useLive(live, state => (state.playing ? undefined : film.notes.find(note => Math.abs(note.at - state.at) < 0.05)));
  const write = () => {
    live.pause();
    setAbout(live.state().at);
  };
  useEffect(() => {
    if (!editable || !ready) return;
    const press = (e: KeyboardEvent) => {
      if (e.key !== 'n' || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input, textarea, [contenteditable], [role=dialog], [role=menu]')) return;
      e.preventDefault();
      write();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [editable, ready, live]);
  // Playing on leaves the moment it was about.
  useEffect(() => {
    if (playing) setAbout(null);
  }, [playing]);
  if (!ready || !editable) return null;
  return (
    <div className='absolute bottom-3 left-1/2 z-10 -translate-x-1/2'>
      {about !== null && <NoteSheet at={about} onClose={() => setAbout(null)} onSay={says => directing.say(about, says)} />}
      <StageTip label='Say what feels off at this moment' keys='N'>
        <button type='button' data-note-trigger aria-expanded={about !== null} onClick={() => (about === null ? write() : setAbout(null))} className={cn(stagePill, about !== null && 'border-foreground/40')}>
          <HugeiconsIcon icon={here ? Note01Icon : Add01Icon} size={13} className='shrink-0 text-muted-foreground' />
          {here ? <Says note={here} /> : <span className='text-foreground'>Add note</span>}
        </button>
      </StageTip>
    </div>
  );
}
const Says = ({ note }: { note: Note }) => (
  <>
    <span className='shrink-0 font-medium text-foreground tabular-nums'>{note.at.toFixed(1)}s</span>
    <span className='min-w-0 truncate text-muted-foreground'>{note.says}</span>
  </>
);

function NoteSheet({ at, onClose, onSay }: { at: number; onClose(): void; onSay(says: string): void }) {
  const [says, setSays] = useState('');
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || sheet.current?.contains(target) || target.closest('[data-note-trigger]')) return;
      onClose();
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [onClose]);
  const add = () => {
    if (says.trim()) onSay(says.trim());
    onClose();
  };
  return (
    <div ref={sheet} role='dialog' aria-label={`Note at ${at.toFixed(1)} seconds`} className={cn(stageSheet, 'left-1/2 origin-bottom -translate-x-1/2')}>
      <Textarea
        autoFocus
        aria-label={`Note at ${at.toFixed(1)} seconds`}
        value={says}
        onChange={e => setSays(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Escape') onClose();
          else if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) add();
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
        placeholder={`What feels off at ${at.toFixed(1)}s?`}
        className={stageSheetField}
      />
      <div className='flex items-center justify-end px-2.5 pb-2.5'>
        <Button variant='secondary' size='sm' disabled={!says.trim()} onClick={add}>
          Add note <Kbd>↵</Kbd>
        </Button>
      </div>
    </div>
  );
}
