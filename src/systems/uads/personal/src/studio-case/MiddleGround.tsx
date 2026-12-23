import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './studio-case.css';

// Where Design Studio sits: what's flexible to explore reaches in from one side, what's true to the product from the other, and Design
// Studio stands where the two cross. Each side is a field of its own hatch, so the middle shows both.
const timings = [1500, 1500, 4000];
const captions = [
  'One-off prototypes are flexible, but connect to nothing',
  'The production repo is the source of truth, but slow to explore in',
  'Design Studio sits between them: flexible to explore, true to your product',
];

/** One-off prototypes on one side, the production repo on the other, and Design Studio where they overlap. */
export default function MiddleGround() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1000, sheet: true, tall: { width: 440, height: 480 } });
  const step = scene.reduced ? 2 : scene.step;
  return <SceneFrame scene={scene} stage={stage} title="where Design Studio sits"
    label="Two fields that overlap. One-off prototypes are flexible to explore; the production repo is true to your product. Design Studio sits where the two meet, and is both">
    <div className={`sd-ground ${stage.tall ? 'is-tall' : ''}`} style={{ height: stage.box.height }} aria-hidden="true">
      <div className="sd-field is-left is-drawn"><p>Flexible to explore</p><i /></div>
      <div className={`sd-field is-right ${step >= 1 ? 'is-drawn' : ''}`}><p>True to your product</p><i /></div>
      <span className="cs-tile is-left is-on">One-off prototypes</span>
      <span className={`cs-tile is-right ${step >= 1 ? 'is-on' : ''}`}>The production repo</span>
      <span className={`cs-tile is-main ${step >= 2 ? 'is-on' : ''}`}>Design Studio</span>
    </div>
  </SceneFrame>;
}
