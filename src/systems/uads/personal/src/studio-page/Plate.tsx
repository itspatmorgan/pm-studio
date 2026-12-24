import type { ReactNode, RefObject } from 'react';
import { NativeStage } from '@unknown-arts/kit/case-study/NativeStage';
import { SceneTour, usePhone, type Scene } from '@unknown-arts/kit/case-study/scene';
import { useDark } from '@unknown-arts/kit/hooks';
import { themeStyle, type Theme } from '../design-studio/explore/StudioWindow';
import '@unknown-arts/kit/case-study/case-study.css';
import '@unknown-arts/kit/case-study/project-card.css';
import '../studio-case/studio-case.css';
import '../design-studio/studio-shapes.css';
import '../design-studio/explore/explore.css';
import './studio-page.css';

// The close-ups on Design Studio's own page. Each shows one thing the Studio does, near enough to read, where the page's opening shows the
// whole window. They share the opening card's language: square panels on the site's dotted paper, one behind and one in front, and only
// the front one casts the hatched shadow. All of it is the Echo app, the sample project that ships with Design Studio, in its own words.
// A plate is drawn at 720 by 464, the size it's shown at beside its words, and as a 400 pixel square on phones.
export const WIDE = { w: 720, h: 464 }, TALL = { w: 400, h: 400 };

export function usePlate() {
  const tall = usePhone();
  return { tall, ...(tall ? TALL : WIDE) };
}
export type PlateSize = ReturnType<typeof usePlate>;

export function Plate({ scene, plate, label, title, className = '', children }: { scene: Scene; plate: PlateSize; /** What it shows, for someone who can't see it. */ label: string; /** What the button plays. */ title: string; className?: string; children: ReactNode }) {
  return <figure className={`cs-scene sg ${plate.tall ? 'is-tall' : ''} ${scene.fade ? 'cs-loop-reset' : ''} ${className}`} ref={scene.ref as RefObject<HTMLElement>} aria-label={label}>
    <div className="sg-plate pc is-sheet">
      <NativeStage width={plate.w} height={plate.h}><div className="sg-in" key={scene.take} aria-hidden="true">{children}</div></NativeStage>
    </div>
    <SceneTour scene={scene} title={title} />
  </figure>;
}

/** One of Echo's screens, laid out `width` wide and drawn at `scale`, in a design system's own colours. */
export function Screen({ width, height, scale, theme = 'echo', within, lofi, children }: { width: number; height: number; scale: number; theme?: Theme; /** Something on the page, to read light or dark from. */ within: RefObject<HTMLElement | null>; lofi?: boolean; children: ReactNode }) {
  const dark = useDark(within);
  return <div className="sg-screen" style={{ width: width * scale, height: height * scale }}>
    <div className="sc-os ss-os dx-os" style={{ ...themeStyle(theme, dark), width, height, transform: `scale(${scale})` }}>
      <div className="ss-panes"><div className="ss-pane"><div className={`ss-app ${lofi ? 'is-lofi' : ''}`}>{children}</div></div></div>
    </div>
  </div>;
}
