import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { FORMATS, aspectOf, type FormatId } from './formats';
import { pickOf, type Moment, type SceneSteps, type Scenes, type Story, type StepsHost } from './story';

/** A scene's own shape, so its frame is the scene's and none is drawn around it. */
const shapeOf = (scenes: Scenes, moment: Moment) => aspectOf((moment.scene && pickOf(scenes, moment.scene)?.format) || 'scene');

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
const LINE = '1px solid color-mix(in srgb, currentColor 18%, transparent)';
const quiet: CSSProperties = { fontSize: 14, lineHeight: 1.45, opacity: 0.65 };
const nameOf = (folder: string) => folder.split('/').at(-1)!.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase());
const lengthOf = (steps: SceneSteps | null | undefined) => steps?.steps.reduce((sum, s) => sum + s.ms, 0) ?? 0;

/** A scene in its place on the board. Given `hold`, it plays to the end of that step and stays there, as that step's picture. */
function Scene({ moment, scenes, host: Host, hold, from = 0, onSteps }: { moment: Moment; scenes: Scenes; host?: StepsHost; hold?: number; /** The step it starts on. */ from?: number; onSteps?: (steps: SceneSteps | null) => void }) {
  const pick = moment.scene ? pickOf(scenes, moment.scene) : null;
  const [steps, setSteps] = useState<SceneSteps | null>(null);
  const sent = useRef(false);
  const left = useRef<number | undefined>(undefined);
  const target = hold ?? from;
  useEffect(() => onSteps?.(steps), [steps]);
  useEffect(() => {
    if (!steps) return;
    if (!sent.current) {
      sent.current = true;
      if (target > 0 && target < steps.steps.length) return steps.jump(target);
    }
    if (hold === undefined || steps.current !== hold || !steps.running) return;
    // Just short of the step's end, where what it's about has happened. A scene off screen waits, and so does this.
    left.current ??= Math.max(0, steps.steps[hold]!.ms - 150);
    const began = performance.now();
    const timer = setTimeout(() => steps.button === 'pause' && steps.press(), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, left.current! - (performance.now() - began));
    };
  }, [steps?.current, steps?.running, steps?.button, !steps]);
  const view = pick && <pick.View />;
  return (
    <div style={{ position: 'relative', aspectRatio: shapeOf(scenes, moment), display: 'grid', alignItems: 'center', overflow: 'hidden', ...(!pick && { border: LINE, borderStyle: 'dashed' }) }}>
      {view ? <div style={{ minWidth: 0 }}>{Host ? <Host value={setSteps}>{view}</Host> : view}</div> : <p style={{ ...quiet, margin: 0, padding: 24, textAlign: 'center' }}>{moment.scene ? `No visual named ${moment.scene}` : 'Scene to make'}</p>}
    </div>
  );
}

/** Whether a box has come near the screen yet. Once near, it stays so. */
function useNear() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current || near) return;
    const seen = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), { rootMargin: '300px' });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [near]);
  return [ref, near] as const;
}

type Open = { moment: number; step: number };

/** One moment: its words, and a picture of each step with what the step says. */
function Row({ n, moment, scenes, host, onOpen }: { n: number; moment: Moment; scenes: Scenes; host?: StepsHost; onOpen: (step: number, from: HTMLElement) => void }) {
  const [ref, near] = useNear();
  const [steps, setSteps] = useState<SceneSteps | null>(null);
  const count = steps?.steps.length ?? 1;
  const version = moment.scene ? pickOf(scenes, moment.scene)?.version : undefined;
  const length = lengthOf(steps);
  return (
    <li style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 48, padding: '40px 0', borderTop: LINE }}>
      <div>
        <p style={{ ...quiet, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
          {n + 1}
          {length > 0 && ` · ${seconds(length)}`}
        </p>
        <h2 style={{ margin: '10px 0 0', fontSize: 23, lineHeight: 1.25, fontWeight: 500, textWrap: 'balance' }}>{moment.title}</h2>
        {moment.line && <p style={{ margin: '10px 0 0', fontSize: 16, lineHeight: 1.5, textWrap: 'pretty' }}>{moment.line}</p>}
        {moment.scene && (
          <p style={{ ...quiet, margin: '16px 0 0' }}>
            {nameOf(moment.scene)}
            {version && ` · ${version}`}
          </p>
        )}
      </div>
      <div ref={ref} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '28px 24px', alignContent: 'start' }}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} style={{ position: 'relative' }}>
            {/* The first says how many there are, so it's made at once. */}
            <div inert>{i === 0 || near ? <Scene moment={moment} scenes={scenes} host={host} hold={i} onSteps={i === 0 ? setSteps : undefined} /> : <div style={{ aspectRatio: shapeOf(scenes, moment) }} />}</div>
            {steps && steps.caption !== undefined && (
              <p style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.45, textWrap: 'pretty' }}>
                {steps.steps[i]!.caption} <span style={{ opacity: 0.6, whiteSpace: 'nowrap' }}>{seconds(steps.steps[i]!.ms)}</span>
              </p>
            )}
            {version && <button type='button' aria-label={`Play ${moment.title}${count > 1 ? `, from step ${i + 1} of ${count}` : ''}`} onClick={e => onOpen(i, e.currentTarget)} style={{ position: 'absolute', inset: 0, cursor: 'zoom-in', outlineOffset: 4 }} />}
          </div>
        ))}
      </div>
    </li>
  );
}

const Press = ({ children, ...props }: { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type='button' {...props} style={{ padding: '10px 16px', fontSize: 15, border: LINE, cursor: 'pointer', ...(props.disabled && { opacity: 0.4, cursor: 'default' }) }}>
    {children}
  </button>
);

/** One moment large and playing, with its words and steps beside it. */
function Playing({ story, scenes, host, open, onOpen, onClose }: { story: Story; scenes: Scenes; host?: StepsHost; open: Open; onOpen: (open: Open) => void; onClose: () => void }) {
  const [steps, setSteps] = useState<SceneSteps | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const moment = story.moments[open.moment]!;
  const count = story.moments.length;
  const go = (by: number) => {
    const next = Math.min(count - 1, Math.max(0, open.moment + by));
    if (next !== open.moment) onOpen({ moment: next, step: 0 });
  };
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') onClose();
      else return;
      e.preventDefault();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });
  return (
    <div ref={box} tabIndex={-1} role='dialog' aria-label={moment.title} className='bg-background' style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '1fr 340px', gap: 48, alignItems: 'center', padding: 48, outline: 'none' }}>
      <Scene key={`${open.moment}-${open.step}`} moment={moment} scenes={scenes} host={host} from={open.step} onSteps={setSteps} />
      <div>
        <p style={{ ...quiet, margin: 0 }}>
          {open.moment + 1} of {count}
        </p>
        <h2 style={{ margin: '10px 0 0', fontSize: 26, lineHeight: 1.22, fontWeight: 500, textWrap: 'balance' }}>{moment.title}</h2>
        {moment.line && <p style={{ margin: '12px 0 0', fontSize: 16, lineHeight: 1.5, textWrap: 'pretty' }}>{moment.line}</p>}
        {steps?.caption !== undefined && (
          <ol style={{ margin: '28px 0 0', padding: 0, listStyle: 'none', borderBottom: LINE }}>
            {steps.steps.map((s, i) => (
              <li key={i} style={{ borderTop: LINE }}>
                <button type='button' aria-current={i === steps.current ? 'step' : undefined} onClick={() => steps.jump(i)} style={{ width: '100%', padding: '10px 0', textAlign: 'left', fontSize: 15, lineHeight: 1.45, cursor: 'pointer', opacity: i === steps.current ? 1 : 0.55 }}>
                  {s.caption}
                </button>
              </li>
            ))}
          </ol>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 28 }}>
          <Press disabled={open.moment === 0} onClick={() => go(-1)}>Previous</Press>
          <Press disabled={open.moment === count - 1} onClick={() => go(1)}>Next</Press>
          <Press onClick={onClose}>Close</Press>
        </div>
      </div>
    </div>
  );
}

// A story read from top to bottom: every moment's words beside a picture of each of its steps, taken from the scene that's
// picked for it. Press a picture to play that moment large, from there. What a film's storyboard is to its shots.
export function StoryScenes({ format, story, scenes, steps: host }: { format: FormatId; story: Story; scenes: Scenes; /** How the design system's scenes hand up their steps. Without it a scene is one picture. */ steps?: StepsHost }) {
  const [open, setOpen] = useState<Open | null>(null);
  const from = useRef<HTMLElement>(null);
  const { width, height } = FORMATS[format];
  return (
    <div style={{ position: 'relative', width, height }}>
      <div inert={!!open} style={{ height: '100%', overflowY: 'auto', overscrollBehavior: 'contain', padding: '56px 64px' }}>
        <header style={{ paddingBottom: 48 }}>
          <h1 style={{ margin: 0, fontSize: 38, lineHeight: 1.12, fontWeight: 500, letterSpacing: '-0.01em' }}>{story.title}</h1>
          {story.line && <p style={{ margin: '14px 0 0', fontSize: 18, lineHeight: 1.5 }}>{story.line}</p>}
          <p style={{ ...quiet, margin: '14px 0 0' }}>
            {story.moments.length} moments
          </p>
        </header>
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', borderBottom: LINE }}>
          {story.moments.map((moment, n) => (
            <Row
              key={`${moment.scene ?? ''}-${n}`}
              n={n}
              moment={moment}
              scenes={scenes}
              host={host}
              onOpen={(step, el) => {
                from.current = el;
                setOpen({ moment: n, step });
              }}
            />
          ))}
        </ol>
      </div>
      {open && (
        <Playing
          story={story}
          scenes={scenes}
          host={host}
          open={open}
          onOpen={setOpen}
          onClose={() => {
            setOpen(null);
            requestAnimationFrame(() => from.current?.focus({ preventScroll: true }));
          }}
        />
      )}
    </div>
  );
}
