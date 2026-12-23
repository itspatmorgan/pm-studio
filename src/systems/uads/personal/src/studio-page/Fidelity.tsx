import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowUp02Icon } from '@hugeicons/core-free-icons';
import { Panel } from '@unknown-arts/kit/case-study/ProjectCardStage';
import { Typing, useScene } from '@unknown-arts/kit/case-study/scene';
import { Inbox } from '../design-studio/StudioShapes';
import { icon } from '../studio-case/StudioUI';
import { Plate, Screen, usePlate } from './Plate';

// One screen, first in lo-fi and then in the product's own parts. It's the same file: Studio draws a screen marked lo-fi in grayscale with
// handwritten type (modules/view/lofi.css), so the layout that was settled is the one that gets finished. The ask is in front, and the
// finished screen is drawn across the sketch. A pointer over it holds the line between the two, to look under either.
const ASK = 'Make it hi-fi with our Product system';
const timings = [1500, 2300, 1700, 3600];
const captions = ['A sketch, to settle the layout', 'Ask for the real thing', 'The same screen, in your product’s own parts', 'The same screen, in your product’s own parts'];

export default function Fidelity() {
  const scene = useScene(timings, captions);
  const plate = usePlate();
  const root = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<number | null>(null);
  // With less motion it rests half drawn, so both are there to see.
  const at = held ?? (scene.reduced ? 50 : scene.step >= 2 ? 100 : 0);
  const size = plate.tall ? { width: 640, height: 556, scale: .55 } : { width: 860, height: 512, scale: .754 };
  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    setHeld(Math.max(0, Math.min(100, (e.clientX - box.left) / box.width * 100)));
  };
  return <Plate scene={scene} plate={plate} title="the sketch and the finished screen"
    label="The Echo app’s feedback inbox, first as a lo-fi sketch in gray with handwritten type. A message asks for it in hi-fi, and the finished screen is drawn across the sketch in the same layout">
    <Panel at="sg-screen-at" className="sg-both">
      <div ref={root} className={held === null ? '' : 'is-held'} style={{ '--at': `${at}%` } as CSSProperties} onPointerMove={follow} onPointerLeave={() => setHeld(null)}>
        <Screen {...size} within={root} lofi><Inbox /></Screen>
        <div className="sg-over"><Screen {...size} within={root}><Inbox /></Screen></div>
        <i className={`sg-seam ${at > 0 && at < 100 || scene.step === 2 ? 'is-on' : ''}`} />
      </div>
    </Panel>
    <Panel front at="sg-ask-at" className="sg-ask">
      <p>{scene.reduced || scene.step >= 2 ? ASK : <Typing text={ASK} run={scene.step === 1} every={42} />}{scene.step < 2 && !scene.reduced && <em />}</p>
      <span className={scene.step >= 1 || scene.reduced ? 'is-ready' : ''}>{icon(ArrowUp02Icon, 16)}</span>
    </Panel>
  </Plate>;
}
