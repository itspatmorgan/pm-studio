import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from '@module/prototypes';
import { STORY_KEYS, type SceneSteps, type StepsHost, type StepsMessage } from './story';

// A scene shown by a storyboard, which asks in the view's address: `?step=2` plays it from that step, and with `&hold=1` it
// plays to the end of that step and stays, as that step's picture. The scene tells the storyboard its steps, and the
// storyboard shows them in its own interface. Opened any other way, the scene is itself, with its own controls.
export function Stepped({ host, children }: { host: StepsHost; children: ReactNode }) {
  const params = useSearchParams();
  const step = params.get('step');
  if (step === null) return children;
  return (
    <Asked host={host} from={Number(step) || 0} hold={params.get('hold') === '1'}>
      {children}
    </Asked>
  );
}

const tell = (message: StepsMessage) => window.parent !== window && window.parent.postMessage(message, window.location.origin);

function Asked({ host: Host, from, hold, children }: { host: StepsHost; from: number; hold: boolean; children: ReactNode }) {
  const [steps, setSteps] = useState<SceneSteps | null>(null);
  const latest = useRef(steps);
  latest.current = steps;
  const sent = useRef(false);
  const left = useRef<number | undefined>(undefined);
  const margin = useRef(200);
  const words = steps && JSON.stringify(steps.steps.map(({ caption, ms }) => ({ caption, ms })));
  useEffect(() => {
    if (steps && words) tell({ visuals: 'steps', captioned: steps.caption !== undefined, steps: JSON.parse(words), current: steps.current });
  }, [words, steps?.current]);
  useEffect(() => {
    if (!steps) return;
    if (!sent.current) {
      sent.current = true;
      if (from > 0 && from < steps.steps.length) return steps.jump(from);
    }
    if (!hold || !steps.running) return;
    // With many scenes starting at once the pause can come late, after the step has gone by: go back, and stop sooner.
    if (steps.current !== from) {
      if (from >= steps.steps.length) return;
      margin.current *= 2;
      left.current = undefined;
      return steps.jump(from);
    }
    // Just short of the step's end, where what it's about has happened. A scene off screen waits, and so does this.
    left.current ??= Math.max(steps.steps[from]!.ms / 2, steps.steps[from]!.ms - margin.current);
    const began = performance.now();
    const timer = setTimeout(() => latest.current?.button === 'pause' && latest.current.press(), left.current);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, left.current! - (performance.now() - began));
    };
  }, [steps?.current, steps?.running, steps?.button, !steps]);
  useEffect(() => {
    const hear = (event: MessageEvent<StepsMessage>) => {
      if (event.source === window.parent && event.origin === window.location.origin && event.data?.visuals === 'jump') latest.current?.jump(event.data.step);
    };
    const key = (event: KeyboardEvent) => {
      if (!STORY_KEYS.includes(event.key) || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      tell({ visuals: 'key', key: event.key });
    };
    window.addEventListener('message', hear);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('message', hear);
      window.removeEventListener('keydown', key);
    };
  }, []);
  return <Host value={setSteps}>{children}</Host>;
}
