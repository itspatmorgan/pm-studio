import type { ReactNode } from 'react';
import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './expansion.css';

// The deck's "Defining the System" diagram: each bot defense question resolves to a piece the platform already had.
const pieces: { question: ReactNode; piece: string }[] = [
  { question: <>How do I <b>detect</b> bot anomalies & attacks?</>, piece: 'Signals' },
  { question: <>How do I <b>take action</b> to stop bots?</>, piece: 'Rules & Alerts' },
  { question: <>How do I <b>monitor</b> bot activity?</>, piece: 'Dashboards' },
];
const timings = [1300, 1500, 1500, 3800];
const captions = ['Three questions customers asked about bots', 'Signals already detected bots', 'Rules and alerts already took action', 'Dashboards already showed the activity'];

/** Bot defense, decomposed into pieces the platform already had. */
export default function ThreePieces() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1000, sheet: true, tall: { width: 440, height: 480 } });
  const answered = scene.reduced ? pieces.length : scene.step;
  return <SceneFrame scene={scene} stage={stage} title="the three pieces" label="Three questions, each answered by an existing platform piece: detect with Signals, take action with Rules and Alerts, monitor with Dashboards">
    <div className={`cs-leads xp-pieces-drawn ${stage.tall ? 'is-tall' : ''}`} style={{ height: stage.box.height }}>{pieces.map((row, i) => <div key={row.piece} className={`cs-lead ${i < answered ? 'is-drawn' : ''}`}>
      <p>{row.question}</p><i aria-hidden="true" /><span className="cs-tile">{row.piece}</span>
    </div>)}</div>
  </SceneFrame>;
}
