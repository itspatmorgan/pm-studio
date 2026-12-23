import { JOB_LEFT, Accepted, HuntEntry, JobHeading, Page, Recommendation, TimelineItem, Triggered, WINDOW, Worked, job } from './SublimeUI';
import { Camera, Pointer, SceneFrame, frame, onCard, useCursor, useScene, useShot, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import './sublime.css';

// The same job when automation is on (patrick/ade-workflow ade/ade-job-completed-auto-accepted): ADÉ accepted its own rule because the
// hunt's match cleared the threshold. By the time anyone opens the page it's all there, as in the product, so nothing arrives by itself:
// a person reads the outcome at the top, scrolls down to the hunt that earned it, and opens its results. Liberty taken: the outcome's
// green bar is a tint.
const timings = [3200, 3400, 1000, 700, 4200];
const captions = [
  'With automation on, ADÉ accepts its own rule and turns it on',
  'The rule was a 99% match in a 14-day hunt, enough to meet the team’s threshold',
  'The hunt lists every message the rule matched', 'The hunt lists every message the rule matched', 'The hunt lists every message the rule matched',
];

/** The outcome, then the evidence that earned it. */
export default function AutoAccepted() {
  const scene = useScene(timings, captions);
  const stage = useStage(WINDOW);
  const step = scene.step;
  const t = useTargets(step);
  const shot = step >= 1 ? 'hunt' : null;
  // The hunt's results open below it, so the scroll that brings the hunt up leaves room for them.
  const view = useShot(shot, shot ? frame(t.rect('hunt'), { ...stage.box, bottom: t.height }, { scale: 1, pad: 72, y: 'start' }) : null);
  const focus = step === 0 ? onCard(t.rect('accepted'), view) : onCard(t.rect('hunt'), view, step >= 2 && step < 4 ? 'end' : 'start', 1.3);
  const outcome = t.rect('accepted');
  // The hand rests over the outcome, and stays there while the page scrolls under it.
  const rest = outcome && { x: outcome.x + outcome.w * .72, y: outcome.y + outcome.h * .62 };
  const at = useCursor(step === 0 ? rest : step >= 2 ? t.at('hunt-toggle') : null, view);
  return <SceneFrame scene={scene} stage={stage} focus={focus} title="the auto-accepted job" label="An ADÉ job page with automation on: ADÉ auto-accepted and activated the recommended rule. Scrolling down, the hunt says the rule is a 99% match with 40 malicious matches and meets the threshold to auto-accept, and opens onto the matched messages">
    <Camera view={view} width={stage.W} height={stage.box.height} cameraRef={t.ref} reduced={scene.reduced} page={t.height}>
      <Page crumbs={['Agents', 'ADÉ', job.subject]} left={JOB_LEFT} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 36, padding: '32px 40px 48px' }}>
        <JobHeading />
        <div className="sb-timeline">
          <TimelineItem icon="check" tone="success"><div data-frame="accepted"><Accepted by="ADÉ" auto /></div></TimelineItem>
          <TimelineItem icon="shield"><Recommendation /></TimelineItem>
          <TimelineItem icon="hunt"><HuntEntry meets open={step >= 4} hover={step === 2 || step === 3} /></TimelineItem>
          <TimelineItem icon="clipboard"><Worked /></TimelineItem>
          <TimelineItem icon="play"><Triggered auto /></TimelineItem>
        </div>
      </Page>
    </Camera>
    <Pointer at={at} visible pressing={step === 3} reduced={scene.reduced} />
  </SceneFrame>;
}
