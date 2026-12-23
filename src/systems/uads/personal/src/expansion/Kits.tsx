import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './expansion.css';

// The deck's "Defense Kits" diagram: the same three pieces, regrouped for each use case. The pieces run down the sheet once, and each kit
// draws across all three. No ship status.
const kits = ['Bot Kit', 'API Security Kit', 'OWASP Attack Kit'];
const pieces = ['Signals', 'Rules & Alerts', 'Dashboards'];
const timings = [900, 1500, 1500, 3800];
const captions = ['Three pieces: Signals, rules and dashboards', 'Together they make a Bot Kit', 'An API Security Kit from the same pieces', 'An OWASP Attack Kit from the same pieces'];

/** One pattern, many kits. */
export default function Kits() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1000, sheet: true, tall: { width: 440, height: 480 } });
  const built = scene.reduced ? kits.length : scene.step;
  return <SceneFrame scene={scene} stage={stage} title="the kits" label="Bot, API Security, and OWASP Attack kits, each made of Signals, Rules and Alerts, and Dashboards">
    <div className={`xp-matrix ${stage.tall ? 'is-tall' : ''}`} style={{ height: stage.box.height }}>
      <div className="xp-matrix-row is-head"><span />{pieces.map(piece => <span key={piece} className="cs-tile">{piece}</span>)}</div>
      {kits.map((kit, k) => <div key={kit} className={`xp-matrix-row ${k < built ? 'is-drawn' : ''} ${k === kits.length - 1 ? 'is-last' : ''}`}>
        <b>{kit}</b>
        {pieces.map((piece, i) => <span key={piece} className="xp-cross" style={{ transitionDelay: `${250 + i * 170}ms` }}><i /></span>)}
      </div>)}
    </div>
  </SceneFrame>;
}
