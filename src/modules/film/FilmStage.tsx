import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type { Dials } from './dials.ts';
import type { Shown } from './film.ts';

export type LiveState = {
  ready: boolean;
  /** Seconds into the film. */
  at: number;
  length: number;
  playing: boolean;
  hearing: boolean;
  /** How it's set now: its dials.json, or what it was last set to here. */
  dials?: Dials;
  /** What plays when, as it's set. */
  clips: Shown[];
  /** Why it can't be shown as it's set. What showed before stays. */
  problem?: string;
};

/** A film that's playing from its script (live.js). */
export type Live = {
  state(): LiveState;
  subscribe(listener: () => void): () => void;
  play(): void;
  pause(): void;
  seek(at: number): void;
  hear(on: boolean): void;
  set(dials?: Dials): void;
  /** Keeps how it's set in the edit's dials.json, which the film is made from. */
  save(dials: Dials): Promise<void>;
  /** Where a file the edit names is, such as a clip's `strip`. */
  at(src: string): string;
};

/** One thing about a film that's playing, drawn again only when that changes: its time does with every frame. */
export const useLive = <T,>(live: Live, pick: (state: LiveState) => T): T => useSyncExternalStore(live.subscribe, () => pick(live.state()));

type Playing = Window & { live?: Live };

/** The film itself, in a page of its own (node/live.ts), so nothing of the studio's reaches it. `folder` is its edit's, from src/. */
export function FilmStage({ folder, label, onLive }: { folder: string; label: string; onLive(live: Live | null): void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const found = useCallback(() => onLive((frame.current?.contentWindow as Playing | null)?.live ?? null), [onLive]);
  // Found again when this page is refreshed and the film in it isn't.
  useEffect(() => {
    found();
    return () => onLive(null);
  }, [found, onLive]);
  return <iframe ref={frame} title={label} className='size-full border-0' src={`${import.meta.env.BASE_URL}__film/${folder}/`} onLoad={found} />;
}
