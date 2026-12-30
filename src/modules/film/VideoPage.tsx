// A video, playing from its script. What's set here shows at once and nothing is rendered. Each part of the page is for one thing: the
// header says which version it is, the stage shows it and takes notes, the timeline says when everything happens, and the panel of dials
// is what can be set.
// It's built like a visual's page (#studio/ui, Stage), so the two read as a family.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Add01Icon, Download01Icon, Undo03Icon, Redo03Icon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons';
import { Button, ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger, Kbd, Textarea } from '#studio/components';
import { artifactLabel, canChangePrototype, readSource, useMe, usePointing } from '#studio/data';
import { cn } from '#studio/runtime';
import { stageChoice, StageHeader, StagePanelButton, StagePanelRoom, stagePill, stageSheet, stageSheetField, StageTip, useSize, useStagePanel } from '#studio/ui';
import { sameSetting, settingOf } from './dials.ts';
import { Directing } from './directing.ts';
import { editAt, parseVideo } from './video.ts';
import { NotMade } from './NotMade';
import { VideoDials } from './VideoDials';
import { VideoStage, type Live, useLive } from './VideoStage';
import type { Finished, LoadedVideo } from './load';
import { VideoTimeline } from './VideoTimeline';

const FRAME = 1 / 30;
const SIZES: Record<string, { width: number; height: number }> = { wide: { width: 1920, height: 1080 }, screen: { width: 1920, height: 1200 }, square: { width: 1080, height: 1080 }, tall: { width: 1080, height: 1920 } };
// The room around the video and for the button under it, the same as a visual's.
const PAD_X = 24;
const PAD_Y = 28;
const PILL = 28;
/** Narrower than this, the panel opens over the video rather than beside it. */
const BESIDE = 860;
const DIALS = { side: 'right' as const, initial: 288, min: 220, max: 480, share: 0.8 };

export default function VideoPage({ proto, item, video, made, finished }: LoadedVideo) {
  const me = useMe();
  const [live, setLive] = useState<Live | null>(null);
  const [directing, setDirecting] = useState<Directing | null>(null);
  const edit = video && editAt(item.path, video.edit);
  const title = artifactLabel(item.path, proto);

  useEffect(() => {
    if (!live || !edit || !video) return setDirecting(null);
    const next = new Directing(live, proto, item.path, video);
    setDirecting(next);
    // Whoever makes the video answers its notes in this file.
    const changed = async (file: { contributor: string; prototype: string; path: string }) => {
      if (file.contributor !== proto.contributorKey || file.prototype !== proto.id || file.path !== item.path) return;
      const read = parseVideo((await readSource(proto, item.path)).content);
      if (read) next.read(read);
    };
    import.meta.hot?.on('studio:file', changed);
    return () => {
      import.meta.hot?.off('studio:file', changed);
      next.close();
    };
    // Not `video`: it's read again after each save, and `changed` hands that on.
  }, [live, edit, proto.contributorKey, proto.id, item.path]);

  const [page, room] = useSize<HTMLElement>();
  const beside = room.width >= BESIDE;
  const panel = useStagePanel('film:dials', DIALS);
  // Over the video it's only open while it's wanted.
  const [over, setOver] = useState(false);
  const dials = beside ? panel : { ...panel, open: over, setOpen: setOver };
  const [note, setNote] = useState<OpenNote>();
  const stopped = useStopped(live);

  usePointing(() => {
    const now = live?.state();
    if (!now?.ready) return null;
    const set = now.dials && settingOf(now.dials);
    return {
      second: Number(now.at.toFixed(2)),
      playing: now.playing,
      version: set && video?.kept.find(kept => sameSetting(set, kept.set))?.name,
      ...(note && { noteAt: note.at }),
    };
  });

  const missing = !video || !edit ? 'This video needs the folder of its edit. Open its source to fix it.' : undefined;
  const folder = `prototypes/${proto.contributorKey}/${proto.id}/${edit}`;
  const size = SIZES[edit?.split('/').at(-1) ?? 'wide']!;
  const editable = canChangePrototype(proto, me);
  const desk = live && directing && !stopped ? { live, directing, editable, note, onNote: setNote } : undefined;
  return (
    <main ref={page} data-full-bleed='' className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <div className='relative flex min-h-0 flex-1'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <StageHeader title={title} about={<About size={size} desk={desk} />} beside={desk && <Versions {...desk} />}>
            {desk && <Steps {...desk} />}
            {import.meta.env.DEV && edit && made && <Download file={`${import.meta.env.BASE_URL}__film/${folder}/finished.mp4`} name={`${title}.mp4`} />}
            {desk && <StagePanelRoom needed={!beside || !panel.open} />}
          </StageHeader>
          {missing ? <Said>{missing}</Said> : !made ? <NotMade path={`src/prototypes/${proto.contributorKey}/${proto.id}/${item.path}`} /> : <Stage size={size} folder={folder} title={title} finished={finished} stopped={stopped} onLive={setLive} desk={desk} />}
        </div>
        {desk && <VideoDials {...desk} panel={dials} over={!beside} />}
        {desk && <StagePanelButton panel={dials} label='Dials' icon={SlidersHorizontalIcon} />}
      </div>
      {desk && <VideoTimeline {...desk} />}
      {desk && <Keys {...desk} />}
    </main>
  );
}

/** The note being written, or the one opened to read, change or remove, and the moment it's about. */
export type OpenNote = { at: number; id?: string };
export type Desk = { live: Live; directing: Directing; editable: boolean; note?: OpenNote; onNote(note?: OpenNote): void };

const Said = ({ children }: { children: string }) => <p className='m-auto max-w-md p-8 text-center text-sm text-balance text-muted-foreground'>{children}</p>;

/** Its size and how long it runs. */
function About({ size, desk }: { size: { width: number; height: number }; desk?: Desk }) {
  return (
    <p className='truncate'>
      {size.width}×{size.height}
      {desk && <Runs {...desk} />}
    </p>
  );
}
function Runs({ live, directing }: Desk) {
  const length = useLive(live, state => state.length);
  const { saving } = useSyncExternalStore(directing.subscribe, directing.now);
  return (
    <>
      {length > 0 && <>&nbsp;·&nbsp;{length.toFixed(1)}s</>}
      {saving === 'failed' && <span role='status' className='text-destructive'>&nbsp;·&nbsp;Not saved yet</span>}
    </>
  );
}

/** The versions of this video: each is a way of setting its dials that was saved, and plays from the start when it's chosen. */
function Versions({ live, directing, editable }: Desk) {
  const dials = useLive(live, state => state.dials);
  const { video } = useSyncExternalStore(directing.subscribe, directing.now);
  if (!dials) return null;
  const now = settingOf(dials);
  const saved = video.kept.some(({ set }) => sameSetting(now, set));
  if (saved && video.kept.length === 1 && !editable) return null;
  return (
    <div role='group' aria-label='Versions' className='ml-2 flex min-w-0 items-center gap-1 overflow-x-auto p-0.5 [scrollbar-width:none]'>
      {video.kept.map(({ name, set }) => {
        const on = sameSetting(now, set);
        const play = () => {
          if (!on) directing.use(set);
          live.seek(0);
          live.play();
        };
        return (
          <ContextMenu key={name}>
            <ContextMenuTrigger className='flex shrink-0'>
              <StageTip label={`Play version ${name}`}>
                <button type='button' aria-pressed={on} className={stageChoice(on)} onClick={play}>
                  {name}
                </button>
              </StageTip>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onClick={play}>Play version {name}</ContextMenuItem>
              {editable && <ContextMenuItem onClick={() => directing.forget(name)}>Remove version {name}</ContextMenuItem>}
            </ContextMenuContent>
          </ContextMenu>
        );
      })}
      {editable && !saved && (
        <StageTip label='Save how the dials are set now, to compare'>
          <button type='button' className={cn(stageChoice(false), 'flex shrink-0 items-center gap-1 pl-1.5')} onClick={directing.keepThis}>
            <HugeiconsIcon icon={Add01Icon} size={12} />
            Save version
          </button>
        </StageTip>
      )}
    </div>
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

/** Why the video can't be played from its script, such as footage that isn't on this computer. */
const useStopped = (live: Live | null) =>
  useSyncExternalStore(live?.subscribe ?? NOTHING, () => {
    const now = live?.state();
    return now && !now.ready ? now.problem : undefined;
  });
const NOTHING = () => () => {};

/** The finished video at full size, or the copy everyone has where it wasn't made. */
function Download({ file, name }: { file: string; name: string }) {
  return (
    <StageTip label='Download the finished video'>
      <Button variant='ghost' size='icon-sm' aria-label='Download the finished video' nativeButton={false} render={<a href={file} download={name} />}>
        <HugeiconsIcon icon={Download01Icon} />
      </Button>
    </StageTip>
  );
}

/** The video as large as the room left for it, in its own shape. It plays from its script, or where it can't, as it was last finished. */
function Stage({ size, folder, title, finished, stopped, onLive, desk }: { size: { width: number; height: number }; folder: string; title: string; finished: Finished; stopped?: string; onLive(live: Live | null): void; desk?: Desk }) {
  const [stage, room] = useSize<HTMLDivElement>();
  const [gone, setGone] = useState(false);
  const scale = Math.max(0, Math.min((room.width - PAD_X * 2) / size.width, (room.height - PAD_Y * 2 - PILL) / size.height));
  return (
    <div ref={stage} className='relative flex min-h-[200px] flex-1 items-center justify-center' style={{ paddingBottom: PILL }}>
      <div className='relative shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/[0.07]' style={{ width: size.width * scale, height: size.height * scale }}>
        {import.meta.env.DEV && room.width > 0 && <VideoStage key={folder} folder={folder} label={title} onLive={onLive} />}
        {desk && <Opening {...desk} />}
        {(stopped || !import.meta.env.DEV) && <LastFinished {...finished} title={title} why={stopped} onGone={() => setGone(true)} />}
      </div>
      {stopped && !gone && <p className='absolute inset-x-6 bottom-4 truncate text-center text-xs text-muted-foreground'>The finished video. {stopped}</p>}
      {desk && <NotePill {...desk} />}
    </div>
  );
}

function LastFinished({ src, still, title, why, onGone }: Finished & { title: string; why?: string; onGone?(): void }) {
  const [gone, setGone] = useState(!src);
  if (gone)
    return (
      <div className='absolute inset-0 grid bg-background'>
        <Said>{why ?? 'This video isn’t finished yet.'}</Said>
      </div>
    );
  return <video className='absolute inset-0 size-full bg-background object-cover' src={src} poster={still} aria-label={title} controls playsInline preload='metadata' onError={() => (setGone(true), onGone?.())} />;
}

/** Until there's a picture, that it's on its way, and once there is, what's wrong with how it's set. */
function Opening({ live }: Desk) {
  const ready = useLive(live, state => state.ready);
  const problem = useLive(live, state => state.problem);
  if (ready && !problem) return null;
  if (ready) return <p role='alert' className='absolute inset-x-3 bottom-3 w-fit rounded-md bg-background px-2.5 py-1.5 text-xs text-destructive shadow-sm'>{problem}</p>;
  return (
    <div className='absolute inset-0 grid bg-background'>
      <Said>Opening the video…</Said>
    </div>
  );
}

/** Where a note is written, about the moment that's showing. Once it's added it's on the timeline, and opening it there brings it back here. */
function NotePill({ live, directing, editable, note, onNote }: Desk) {
  const { video } = useSyncExternalStore(directing.subscribe, directing.now);
  const ready = useLive(live, state => state.ready);
  const playing = useLive(live, state => state.playing);
  const read = note?.id ? video.notes.find(({ id }) => id === note.id) : undefined;
  const write = () => {
    live.pause();
    const { at } = live.state();
    // Said twice about one moment, it's one note.
    onNote({ at, id: directing.now().video.notes.find(each => Math.abs(each.at - at) < 0.05)?.id });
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
  useEffect(() => {
    if (!note?.id) return;
    live.pause();
    live.seek(note.at);
  }, [note?.id, live]);
  // Playing on leaves the moment it was about.
  useEffect(() => {
    if (playing) onNote();
  }, [playing]);
  if (!ready || (!editable && !note)) return null;
  return (
    <div className='absolute bottom-3 left-1/2 z-10 -translate-x-1/2'>
      {note && (!note.id || read) && (
        <NoteSheet
          key={note.id ?? note.at}
          at={note.at}
          said={read?.says}
          editable={editable}
          onClose={() => onNote()}
          onSay={says => (read ? directing.reword(read.id, says) : directing.say(note.at, says))}
          onRemove={read && (() => directing.unsay(read.id))}
        />
      )}
      {editable && (
        <StageTip label='Say what feels off at this moment' keys='N'>
          <button type='button' data-note-trigger='' aria-expanded={!!note} onClick={() => (note ? onNote() : write())} className={cn(stagePill, note && 'border-foreground/40')}>
            <HugeiconsIcon icon={Add01Icon} size={13} className='shrink-0 text-muted-foreground' />
            <span className='text-foreground'>Add note</span>
          </button>
        </StageTip>
      )}
    </div>
  );
}

function NoteSheet({ at, said = '', editable, onClose, onSay, onRemove }: { at: number; said?: string; editable: boolean; onClose(): void; onSay(says: string): void; onRemove?: () => void }) {
  const [says, setSays] = useState(said);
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
    if (says.trim() && says.trim() !== said) onSay(says.trim());
    onClose();
  };
  return (
    <div ref={sheet} role='dialog' aria-label={`Note at ${at.toFixed(1)} seconds`} className={cn(stageSheet, 'left-1/2 origin-bottom -translate-x-1/2')}>
      <Textarea
        autoFocus
        readOnly={!editable}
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
        placeholder='What feels off here?'
        className={stageSheetField}
      />
      <div className='flex items-center gap-1 px-2.5 pb-2.5'>
        <span className='mr-auto pl-1.5 text-xs text-muted-foreground tabular-nums'>At {at.toFixed(1)}s</span>
        {editable && onRemove && (
          <Button
            variant='ghost'
            size='sm'
            onClick={() => {
              onRemove();
              onClose();
            }}
          >
            Remove
          </Button>
        )}
        {editable && (
          <Button variant='secondary' size='sm' disabled={!says.trim() || says.trim() === said} onClick={add}>
            {onRemove ? 'Save' : 'Add note'} <Kbd>↵</Kbd>
          </Button>
        )}
      </div>
    </div>
  );
}
