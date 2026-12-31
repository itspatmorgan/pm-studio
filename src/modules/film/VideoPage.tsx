// A video. Its newest version plays from its script: what's set here shows at once, is only being tried until it's saved, and nothing is
// rendered. An older one plays as it was finished, or from the script too if it was set by hand since. Each part of the page is for one thing: the header says which version it is and lists the others, the stage shows it, the
// timeline says when everything happens, and the adjustments are what can be set.
// It's built like a visual's page (#studio/ui, Stage), so the two read as a family.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Download01Icon } from '@hugeicons/core-free-icons';
import { Button, toast } from '#studio/components';
import { artifactLabel, canChangePrototype, readSource, useMe, usePointing } from '#studio/data';
import { AdjustmentsRoom, StageHeader, StageTip, UndoRedo, useAdjustments, useSize } from '#studio/ui';
import { Directing, isTrying } from './directing.ts';
import { currentOf, editAt, parseVideo, versionAfter, type VideoFile } from './video.ts';
import { NotMade } from './NotMade';
import { VideoDials } from './VideoDials';
import { VideoStage, type Live, useLive } from './VideoStage';
import type { Finished, LoadedVideo } from './load';
import { VideoVersions } from './VideoVersions';
import { VideoTimeline } from './VideoTimeline';

const FRAME = 1 / 30;
const SIZES: Record<string, { width: number; height: number }> = { wide: { width: 1920, height: 1080 }, screen: { width: 1920, height: 1200 }, square: { width: 1080, height: 1080 }, tall: { width: 1080, height: 1920 } };
// The room around the video and for what's said under it, the same as a visual's.
const PAD_X = 24;
const PAD_Y = 28;
const UNDER = 28;

export default function VideoPage({ proto, item, video: loaded, made: filmed, finished }: LoadedVideo) {
  const me = useMe();
  const [live, setLive] = useState<Live | null>(null);
  const [directing, setDirecting] = useState<Directing | null>(null);
  const video = useNow(loaded, proto, item.path);
  const edit = video && editAt(item.path, video.edit);
  const title = artifactLabel(item.path, proto);

  const [page, room] = useSize<HTMLElement>();
  const adjustments = useAdjustments(room.width);
  const stopped = useStopped(live);

  // The one that's current until another is asked for, or was just made here.
  const [asked, setAsked] = useState<string>();
  const [made, setMade] = useState<string>();
  const versions = video?.versions ?? [];
  const current = video ? currentOf(video) : undefined;
  const newest = versions.at(-1);
  const version = versions.find(({ name }) => name === made) ?? versions.find(({ name }) => name === asked) ?? current ?? newest;
  // Its cut isn't on this computer, so there's nothing to play or download.
  const [away, setAway] = useState<string>();
  // The newest is what its script makes. An older one plays from it too when it's set another way than it was finished.
  const own = version !== newest ? version?.setting : undefined;
  const older = Boolean(version && version !== newest && !own);

  useEffect(() => {
    if (!live || !edit || older) return setDirecting(null);
    const next = new Directing(live, proto, item.path, version?.name, own);
    setDirecting(next);
    return () => next.close();
    // How it's set can change while it's open, which the next effect sees to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, edit, older, version?.name, proto.contributorKey, proto.id, item.path]);
  useEffect(() => directing?.setAs(own), [directing, own]);
  // Drawn again when something starts or stops being tried.
  useSyncExternalStore(directing?.subscribe ?? NOTHING, () => directing?.now().changed);

  usePointing(() => {
    const now = live?.state();
    return { version: version?.name, ...(now?.ready && { second: Number(now.at.toFixed(2)), playing: now.playing }) };
  });

  const missing = !video || !edit ? 'This video needs the folder of its edit. Open its source to fix it.' : undefined;
  const folder = `prototypes/${proto.contributorKey}/${proto.id}/${edit}`;
  const size = SIZES[edit?.split('/').at(-1) ?? 'wide']!;
  const editable = canChangePrototype(proto, me);
  const desk = live && directing && !stopped ? { live, directing, editable } : undefined;
  return (
    <main ref={page} data-full-bleed='' className='flex min-h-0 min-w-0 flex-1 flex-col'>
      <div className='relative flex min-h-0 flex-1'>
        <div className='flex min-w-0 flex-1 flex-col'>
          <StageHeader title={title} about={<About size={size} desk={desk} />} beside={version && <VideoVersions versions={versions} showing={version.name} current={current?.name} trying={versions.flatMap(({ name }) => (isTrying(proto, item.path, name) ? [name] : []))} onShow={name => (setMade(undefined), setAsked(name))} />}>
            {desk && <Steps {...desk} />}
            {import.meta.env.DEV && editable && filmed && version && version !== current && version.finished !== false && away !== version.name && <MakeCurrent key={version.name} version={version.name} folder={folder} />}
            {import.meta.env.DEV && edit && filmed && version?.finished !== false && (!version || away !== version.name) && <Download file={`${import.meta.env.BASE_URL}__film/${folder}/${version && version !== current ? version.name : 'finished'}.mp4`} name={version ? `${title} ${version.name}` : title} />}
            {desk && <AdjustmentsRoom place={adjustments} />}
          </StageHeader>
          {missing ? <Said>{missing}</Said> : !filmed ? <NotMade path={`src/prototypes/${proto.contributorKey}/${proto.id}/${item.path}`} /> : <Stage key={older ? version!.name : 'live'} size={size} folder={folder} title={title} finished={version === current ? finished : import.meta.env.DEV && version!.finished !== false ? { src: `${import.meta.env.BASE_URL}__film/${folder}/${version!.name}.mp4` } : {}} older={older ? version!.name : undefined} stopped={stopped} onLive={setLive} onAway={() => setAway(version?.name)} desk={desk} />}
        </div>
        {desk && <VideoDials {...desk} place={adjustments} version={version?.name} next={newest && versionAfter(newest.name)} onMade={setMade} />}
      </div>
      {desk && <VideoTimeline {...desk} />}
      {desk && <Keys {...desk} />}
    </main>
  );
}

export type Desk = { live: Live; directing: Directing; editable: boolean };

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
function Runs({ live }: Desk) {
  const length = useLive(live, state => state.length);
  return length > 0 && <>&nbsp;·&nbsp;{length.toFixed(1)}s</>;
}

/** The video's file as it is now: whoever makes the video adds a version while this is open. */
function useNow(loaded: VideoFile | null, proto: LoadedVideo['proto'], path: string) {
  const [video, setVideo] = useState(loaded);
  useEffect(() => {
    setVideo(loaded);
    const changed = async (file: { contributor: string; prototype: string; path: string }) => {
      if (file.contributor !== proto.contributorKey || file.prototype !== proto.id || file.path !== path) return;
      const read = parseVideo((await readSource(proto, path)).content);
      if (read) setVideo(read);
    };
    import.meta.hot?.on('studio:file', changed);
    return () => import.meta.hot?.off('studio:file', changed);
  }, [loaded, proto, path]);
  return video;
}

/** Puts an older version back everywhere. The finished copy is made again, which takes a moment. */
function MakeCurrent({ version, folder }: { version: string; folder: string }) {
  const [making, setMaking] = useState(false);
  const make = async () => {
    setMaking(true);
    const answer = await fetch(`${import.meta.env.BASE_URL}__film/${folder}/current`, { method: 'POST', body: JSON.stringify({ version }) }).catch(() => undefined);
    if (!answer?.ok) toast.add({ title: ((await answer?.json().catch(() => ({}))) as { error?: string } | undefined)?.error ?? `Couldn’t make ${version} current.` });
    setMaking(false);
  };
  return (
    <Button variant='secondary' size='sm' className='mr-1' disabled={making} onClick={() => void make()}>
      {making ? 'Making current…' : 'Make current'}
    </Button>
  );
}

function Steps({ directing, editable }: Desk) {
  const { canUndo, canRedo } = useSyncExternalStore(directing.subscribe, directing.now);
  if (!editable) return null;
  return <UndoRedo canUndo={canUndo} canRedo={canRedo} onUndo={directing.undo} onRedo={directing.redo} />;
}

function Keys({ live, directing, editable }: Desk) {
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (on.closest('input:not([type=range]), textarea, [contenteditable], [role=dialog], [role=menu]')) return;
      const step = { ArrowLeft: -FRAME, ArrowRight: FRAME }[e.key];
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      else if (e.key === ' ' && !on.closest('button, a, [role=separator]')) {
        if (live.state().playing) live.pause();
        else live.play();
      } else if (step && !on.closest('input, [role=slider]:not([data-scrub]), [role=separator]')) {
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

/** The version showing, as it was finished, at full size, or the copy everyone has where it wasn't made. */
function Download({ file, name }: { file: string; name: string }) {
  return (
    <StageTip label={`Download ${name}`}>
      <Button variant='ghost' size='icon-sm' aria-label={`Download ${name}`} nativeButton={false} render={<a href={file} download={`${name}.mp4`} />}>
        <HugeiconsIcon icon={Download01Icon} />
      </Button>
    </StageTip>
  );
}

/** The video as large as the room left for it, in its own shape. It plays from its script, or where it can't, as it was finished. One
 *  named in `older` always plays as it was finished. */
function Stage({ size, folder, title, finished, older, stopped, onLive, onAway, desk }: { size: { width: number; height: number }; folder: string; title: string; finished: Finished; older?: string; stopped?: string; onLive(live: Live | null): void; onAway(): void; desk?: Desk }) {
  const [stage, room] = useSize<HTMLDivElement>();
  const [gone, setGone] = useState(false);
  const scale = Math.max(0, Math.min((room.width - PAD_X * 2) / size.width, (room.height - PAD_Y * 2 - UNDER) / size.height));
  return (
    <div ref={stage} className='relative flex min-h-[200px] flex-1 items-center justify-center' style={{ paddingBottom: UNDER }}>
      <div className='relative shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/[0.07]' style={{ width: size.width * scale, height: size.height * scale }}>
        {older ? (
          <LastFinished {...finished} title={`${title} ${older}`} why={`${older} plays in the studio on the computer that made it.`} onGone={onAway} />
        ) : (
          <>
            {import.meta.env.DEV && room.width > 0 && <VideoStage key={folder} folder={folder} label={title} onLive={onLive} />}
            {desk && <Opening {...desk} />}
            {(stopped || !import.meta.env.DEV) && <LastFinished {...finished} title={title} why={stopped} onGone={() => setGone(true)} />}
          </>
        )}
      </div>
      {stopped && !gone && !older && finished.src && <p className='absolute inset-x-6 bottom-4 truncate text-center text-xs text-muted-foreground'>The finished video. {stopped}</p>}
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
