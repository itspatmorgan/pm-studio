// A storyboard on a visual's page: Visuals' own interface, drawn with Studio's system, around scenes that each stay in their
// project's. The story is data (its words, its order, and its scenes by name); every picture is that scene's lead version in
// its own preview, asked for one step at a time (lib/Stepped.tsx). So what belongs to the tool and what's being designed never
// share a surface.
import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowLeft02Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import type { Prototype } from '#studio/data';
import { Button, Kbd } from '#studio/components';
import { cn } from '#studio/runtime';
import { FORMATS } from './lib/formats.ts';
import { STORY_KEYS, type Moment, type StepsMessage, type Story } from './lib/story.ts';
import { Live, leadOf, useSize, versionHref, versionName, visualName } from './shared.tsx';
import type { Visual } from './visuals.ts';

/** The moment that's open, and the step it was opened at. */
export type OpenMoment = { moment: number; step: number };
type Steps = Omit<Extract<StepsMessage, { visuals: 'steps' }>, 'visuals'>;

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
const sceneOf = (visuals: Visual[], moment: Moment) => visuals.find(visual => visual.folder === moment.scene);

// One scene in its own preview: playing from a step, or held at the end of it as its picture.
function Scene({ scene, proto, step, hold = false, maxHeight = Infinity, jump, onSteps, onKey }: {
  scene: Visual;
  proto: Prototype;
  step: number;
  hold?: boolean;
  maxHeight?: number;
  /** A step to go to now: a new object each time it's asked. */
  jump?: { step: number } | null;
  onSteps?: (steps: Steps) => void;
  onKey?: (key: string) => void;
}) {
  const version = leadOf(scene);
  const format = FORMATS[version.format];
  const item = proto.artifacts.find(a => a.studioId === version.studioId);
  const [box, size] = useSize<HTMLDivElement>();
  const width = Math.min(size.width, maxHeight * (format.width / format.height));
  const height = width * (format.height / format.width);
  const heard = useRef({ onSteps, onKey });
  heard.current = { onSteps, onKey };
  const preview = () => box.current?.querySelector('iframe')?.contentWindow;
  useEffect(() => {
    const hear = (event: MessageEvent<StepsMessage>) => {
      if (event.origin !== window.location.origin || !event.source || event.source !== preview()) return;
      if (event.data?.visuals === 'steps') heard.current.onSteps?.(event.data);
      else if (event.data?.visuals === 'key' && STORY_KEYS.includes(event.data.key)) heard.current.onKey?.(event.data.key);
    };
    window.addEventListener('message', hear);
    return () => window.removeEventListener('message', hear);
  }, []);
  useEffect(() => {
    if (jump) preview()?.postMessage({ visuals: 'jump', step: jump.step } satisfies StepsMessage, window.location.origin);
  }, [jump]);
  return (
    <div ref={box} className='flex w-full justify-center'>
      <div className='shrink-0 overflow-hidden rounded-lg bg-muted/50 ring-1 ring-foreground/10' style={{ width, height }}>
        {item && width > 0 && (
          <Live visual={scene} version={version} origin={{ proto, item }} width={width} height={height} interactive={!hold} search={`?step=${step}${hold ? '&hold=1' : ''}`} />
        )}
      </div>
    </div>
  );
}

// The scene a moment uses, as a link to its own page, where its versions are.
function SceneLink({ moment, scene }: { moment: Moment; scene?: Visual }) {
  if (!scene) return <p className='text-xs text-muted-foreground'>{moment.scene ? `No visual named ${moment.scene}` : 'Scene to make'}</p>;
  return (
    <Link
      to={versionHref(scene) as never}
      className='-mx-1 inline-flex items-center gap-1 rounded-sm px-1 text-xs text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
    >
      Scene: {visualName(scene)} {versionName(leadOf(scene))}
      <HugeiconsIcon icon={ArrowRight01Icon} size={12} aria-hidden />
    </Link>
  );
}

function Row({ n, moment, scene, proto, onOpen }: { n: number; moment: Moment; scene?: Visual; proto: Prototype; onOpen: (step: number) => void }) {
  const [steps, setSteps] = useState<Steps | null>(null);
  const count = steps?.steps.length ?? 1;
  return (
    <li className='grid gap-x-10 gap-y-5 border-t border-border py-8 @3xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]'>
      <div className='flex flex-col items-start gap-1.5'>
        <p className='text-xs text-muted-foreground tabular-nums'>{n + 1}</p>
        <h2 className='text-base font-medium text-balance text-foreground'>{moment.title}</h2>
        {moment.line && <p className='text-sm text-pretty text-muted-foreground'>{moment.line}</p>}
        <div className='mt-1.5'>
          <SceneLink moment={moment} scene={scene} />
        </div>
      </div>
      {scene ? (
        <ol className='grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] content-start gap-x-4 gap-y-6'>
          {Array.from({ length: count }, (_, i) => (
            <li key={i} className='flex flex-col gap-2'>
              <button
                type='button'
                data-moment={`${n}-${i}`}
                aria-label={`Play ${moment.title}${count > 1 ? `, from step ${i + 1} of ${count}` : ''}`}
                onClick={() => onOpen(i)}
                className='group relative block w-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'
              >
                <Scene scene={scene} proto={proto} step={i} hold onSteps={i === 0 ? setSteps : undefined} />
                <span aria-hidden className='absolute inset-0 rounded-lg transition-colors group-hover:bg-foreground/5' />
              </button>
              {steps?.captioned && (
                <p className='text-xs text-pretty text-foreground'>
                  {steps.steps[i]!.caption} <span className='whitespace-nowrap text-muted-foreground tabular-nums'>{seconds(steps.steps[i]!.ms)}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className='grid h-32 place-items-center rounded-lg border border-dashed border-border text-xs text-muted-foreground'>Scene to make</div>
      )}
    </li>
  );
}

// One moment, large and playing. The bar over it is the storyboard's; the frame under it is the scene.
function Opened({ story, visuals, proto, open, onOpen }: { story: Story; visuals: Visual[]; proto: Prototype; open: OpenMoment; onOpen: (open: OpenMoment | null) => void }) {
  const moment = story.moments[open.moment]!;
  const scene = sceneOf(visuals, moment);
  const count = story.moments.length;
  const [steps, setSteps] = useState<Steps | null>(null);
  const [jump, setJump] = useState<{ step: number } | null>(null);
  const [body, size] = useSize<HTMLDivElement>();
  const go = (by: number) => {
    const next = open.moment + by;
    if (next >= 0 && next < count) onOpen({ moment: next, step: 0 });
  };
  // From the page's own keys the visual's page moves it (VisualPage.tsx); these are the ones the scene passes on.
  const onKey = (key: string) => (key === 'Escape' ? onOpen(null) : go(key === 'ArrowRight' ? 1 : -1));
  return (
    <section aria-label={moment.title} className='flex h-full w-full flex-col'>
      <div role='toolbar' aria-label='Storyboard' className='flex shrink-0 items-center justify-between gap-3 border-b border-border px-3 pt-2 pb-1.5'>
        <Button variant='ghost' size='sm' autoFocus onClick={() => onOpen(null)}>
          <HugeiconsIcon icon={ArrowLeft02Icon} /> Back to storyboard <Kbd>Esc</Kbd>
        </Button>
        <div className='flex items-center gap-1.5'>
          <p aria-live='polite' className='mr-1.5 text-xs text-muted-foreground tabular-nums'>
            Moment {open.moment + 1} of {count}
          </p>
          <Button variant='outline' size='sm' disabled={open.moment === 0} onClick={() => go(-1)}>
            <HugeiconsIcon icon={ArrowLeft01Icon} /> Previous
          </Button>
          <Button variant='outline' size='sm' disabled={open.moment === count - 1} onClick={() => go(1)}>
            Next <HugeiconsIcon icon={ArrowRight01Icon} />
          </Button>
        </div>
      </div>
      <div className='min-h-0 flex-1 overflow-y-auto px-6 pt-6 pb-14'>
        <div className='grid min-h-full items-center gap-8 @3xl:h-full @3xl:grid-cols-[minmax(0,1fr)_17rem]'>
          <div ref={body} className='flex w-full items-center @3xl:h-full'>
            {scene ? (
              <Scene
                key={`${scene.id}-${open.moment}`}
                scene={scene}
                proto={proto}
                step={open.step}
                maxHeight={Math.max(240, size.height)}
                jump={jump}
                onSteps={setSteps}
                onKey={onKey}
              />
            ) : (
              <div className='grid h-64 w-full place-items-center rounded-lg border border-dashed border-border text-sm text-muted-foreground'>Scene to make</div>
            )}
          </div>
          <div className='flex flex-col gap-5'>
            <div className='flex flex-col items-start gap-1.5'>
              <h2 className='text-lg font-medium text-balance text-foreground'>{moment.title}</h2>
              {moment.line && <p className='text-sm text-pretty text-muted-foreground'>{moment.line}</p>}
            </div>
            {steps?.captioned && (
              <div>
                <p id='story-steps' className='mb-1 text-xs font-medium text-muted-foreground'>
                  Steps
                </p>
                <ol aria-labelledby='story-steps' className='-mx-2'>
                  {steps.steps.map((step, i) => (
                    <li key={i}>
                      <button
                        type='button'
                        aria-current={i === steps.current ? 'step' : undefined}
                        onClick={() => setJump({ step: i })}
                        className={cn(
                          'flex w-full items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring',
                          i === steps.current ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground',
                        )}
                      >
                        {step.caption}
                        <span className='text-xs text-muted-foreground tabular-nums'>{seconds(step.ms)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <SceneLink moment={moment} scene={scene} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function StoryStage({ story, visuals, proto, open, onOpen }: { story: Story; visuals: Visual[]; proto: Prototype; open: OpenMoment | null; onOpen: (open: OpenMoment | null) => void }) {
  // Back on the board, the keyboard is where it was, on the picture that was opened.
  const root = useRef<HTMLDivElement>(null);
  const was = useRef<OpenMoment | null>(null);
  useEffect(() => {
    if (!open && was.current) {
      const { moment, step } = was.current;
      root.current?.querySelector<HTMLElement>(`[data-moment="${moment}-${step}"]`)?.focus({ preventScroll: true });
    }
    was.current = open;
  }, [open]);
  return (
    <div ref={root} className='relative h-full w-full min-w-0 self-stretch @container'>
      {/* Kept under an open moment, so its pictures and its place are there to come back to. */}
      <div inert={!!open} className={cn('h-full overflow-y-auto px-14 pt-8 pb-16', open && 'invisible')}>
        <div>
          <div className='pb-8'>
            <p className='text-xl font-semibold tracking-tight text-balance text-foreground'>{story.title}</p>
            {story.line && <p className='mt-1.5 text-sm text-pretty text-muted-foreground'>{story.line}</p>}
          </div>
          <ol>
            {story.moments.map((moment, n) => (
              <Row key={`${moment.scene ?? ''}-${n}`} n={n} moment={moment} scene={sceneOf(visuals, moment)} proto={proto} onOpen={step => onOpen({ moment: n, step })} />
            ))}
          </ol>
        </div>
      </div>
      {open && (
        <div className='absolute inset-0 bg-background'>
          <Opened key={open.moment} story={story} visuals={visuals} proto={proto} open={open} onOpen={onOpen} />
        </div>
      )}
    </div>
  );
}
