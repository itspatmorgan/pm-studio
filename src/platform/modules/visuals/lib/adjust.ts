import { useEffect, useMemo, useState } from 'react';
import { playbackTarget } from './playback.ts';

// What can be set by hand in a version, declared in its defineVisual({ adjust: { … } }) and read back by its own drawing:
//
//   export const visual = defineVisual({
//     format: 'x-header',
//     adjust: { lines: { group: 'Lines', label: 'How many', value: 54, min: 20, max: 90, step: 1 } },
//   });
//   const { lines } = useAdjust(visual);
//
// The visual's page shows them as sliders and choices. While one is dragged, the page tells the drawing the value it's at;
// what it settles on is written into the version's file, so an export, a site and an agent all read the same thing.

type Named = {
  /** The heading it's under: the part of the picture it sets, such as "Lines". */
  group: string;
  label: string;
  /** What turning it does, in a sentence. */
  about?: string;
};
export type Amount = Named & { value: number; min: number; max: number; step: number; unit?: string };
/** One of a few, by name: each option's value, and what it's called. */
export type Choice = Named & { value: string; options: Record<string, string> };
export type Adjustment = Amount | Choice;
export type Adjust = Record<string, Adjustment>;
export type Setting = Record<string, number | string>;

export const isChoice = (adjustment: Adjustment): adjustment is Choice => 'options' in adjustment;
export const settingOf = (adjust: Adjust): Setting =>
  Object.fromEntries(Object.entries(adjust).map(([name, { value }]) => [name, value]));

type Values<A extends Adjust> = {
  [Name in keyof A]: A[Name] extends { options: infer O } ? keyof O & string : number;
};

/** Between a version's frame and the page showing it. */
export const ADJUST = 'visual:adjust';
/** From the page: what it's being set to, or null once the file says the same. */
export type AdjustMessage = { type: typeof ADJUST; setting: Setting | null };
/** From the frame, once it can listen. */
export type AdjustRequest = { type: typeof ADJUST; ask: true };

/** What the version's adjustments are set to now, for its drawing. */
export function useAdjust<A extends Adjust>(visual: { adjust: A }): Values<A> {
  const { adjust } = visual;
  const [setting, setSetting] = useState<Setting | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const hear = (event: MessageEvent) => {
      if (event.source !== window.parent || event.data?.type !== ADJUST) return;
      setSetting((event.data as AdjustMessage).setting);
    };
    window.addEventListener('message', hear);
    window.parent.postMessage({ type: ADJUST, ask: true } satisfies AdjustRequest, playbackTarget());
    return () => window.removeEventListener('message', hear);
  }, []);
  return useMemo(() => {
    const own = settingOf(adjust);
    return Object.fromEntries(Object.keys(own).map(name => [name, setting?.[name] ?? own[name]])) as Values<A>;
  }, [adjust, setting]);
}
