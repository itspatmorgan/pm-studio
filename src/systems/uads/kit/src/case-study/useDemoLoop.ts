import { createContext, useContext, useEffect, useRef, useState, type Context } from 'react';

/** How a demo that plays once is played: resting on its last step (a card that plays when hovered); from its first, once, as it comes
 *  into view (`first`, for a host that shows it arriving); or from its first over and over (`loop`, for one shown among demos that
 *  cycle), resting on its last step for a while each time. The page's HTML shows the step it starts on, so nothing jumps when scripts
 *  run. The context is registered once per page, so a host reaches the cards even where they come to this file through another install. */
type Start = 'last' | 'first' | 'loop';
const startKey = Symbol.for('@unknown-arts/kit/case-study/demo-start');
export const DemoStart: Context<Start> = ((globalThis as Record<symbol, unknown>)[startKey] ??= createContext<Start>('last')) as never;
/** How long a looping card rests on its last step, the one that makes its point. */
const REST_MS = 4000;

/** Deterministic, visible-only playback; manual interaction pauses the script. With `once`, it plays through a single time and holds the last step. */
export function useDemoLoop(durations: readonly number[], initial = 0, resetFade = true, once = false) {
  const ref = useRef<HTMLElement>(null);
  const start = useContext(DemoStart);
  const [step, setStep] = useState(once && start !== 'last' ? 0 : initial);
  const cycles = once && start === 'loop';
  const [playing, setPlaying] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [generation, setGeneration] = useState(0);
  const version = useRef(0);
  const elapsed = useRef(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { setVisible(entry.isIntersecting); if (entry.isIntersecting) setSeen(true); }, { threshold: .12 });
    if (ref.current) observer.observe(ref.current);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => { setReduced(media.matches); if (media.matches) { setPlaying(false); if (once) setStep(durations.length - 1); } };
    const visibility = () => setForeground(!document.hidden);
    motion(); visibility();
    media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    return () => { observer.disconnect(); media.removeEventListener('change', motion); document.removeEventListener('visibilitychange', visibility); };
  }, []);

  useEffect(() => {
    if (!playing || !visible || !foreground || (once && !cycles && step === durations.length - 1)) return;
    const start = performance.now();
    const hold = cycles && step === durations.length - 1 ? Math.max(REST_MS, durations[step]) : durations[step];
    const current = version.current;
    let finished = false;
    let resetTimer: number | undefined;
    const advance = () => {
      finished = true; elapsed.current = 0;
      setStep(s => (s + 1) % durations.length);
      setResetting(false);
    };
    const timer = window.setTimeout(() => {
      if (resetFade && step === durations.length - 1 && !reduced) {
        setResetting(true);
        resetTimer = window.setTimeout(advance, 180);
      } else advance();
    }, Math.max(0, hold - elapsed.current));
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(resetTimer);
      if (resetTimer !== undefined) setResetting(false);
      if (!finished && current === version.current) elapsed.current += performance.now() - start;
    };
  }, [step, playing, visible, foreground, generation, durations, reduced, resetFade, once, cycles]);

  const choose = (next: number) => { version.current++; elapsed.current = 0; setPlaying(false); setResetting(false); setStep(Math.max(0, Math.min(durations.length - 1, next))); setGeneration(g => g + 1); };
  // Jump to a step and keep playing from there (a chapter picked from a scene's progress).
  const jump = (next: number) => { version.current++; elapsed.current = 0; setResetting(false); setStep(Math.max(0, Math.min(durations.length - 1, next))); setPlaying(true); setGeneration(g => g + 1); };
  const replay = () => { version.current++; elapsed.current = 0; setStep(0); setResetting(false); setPlaying(true); setGeneration(g => g + 1); };
  // How long one time through takes, its rest included.
  const ms = durations.reduce((sum, d) => sum + d, 0) + (cycles ? Math.max(0, REST_MS - durations[durations.length - 1]) : 0);
  return { ref, ms, step, playing, reduced, seen, visible: visible && foreground, resetting, count: durations.length, choose, jump, replay, toggle: () => setPlaying(p => !p), pause: () => setPlaying(false) };
}
export type DemoLoop = ReturnType<typeof useDemoLoop>;
