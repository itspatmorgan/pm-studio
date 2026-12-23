import { JOB_LEFT, Accepted, HuntEntry, JobHeading, Page, Recommendation, TimelineItem, Triggered, WINDOW, Worked, job } from './SublimeUI';
import { Camera, HOME, Pointer, SceneFrame, Typing, frame, onCard, useCursor, useScene, useShot, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import './sublime.css';

// The ADÉ job page (patrick/ade-workflow ade/ade-job-completed-review, AdeJobTimeline and JobCompletedCard): ADÉ's recommended rule
// waits for review, and accepting it runs through the product's Accept Recommendation modal. Copy is the source's; dates are its sample data.
const timings = [2000, 3700, 1800, 1100, 700, 2900, 1000, 700, 1500, 3000];
const captions = [
  'ADÉ recommends a rule the team can read',
  'Below it, the 14-day hunt shows what the rule catches and what it gets wrong',
  ...Array<string>(6).fill('A person accepts it and leaves a note for the team'),
  'The rule is live, and the team can still edit it', 'The rule is live, and the team can still edit it',
];
const note = 'Same lure we saw last week. Turning it on.';

function AcceptModal({ open, pressed, typing, reduced }: { open: boolean; pressed: boolean; typing: boolean; reduced: boolean }) {
  return <div className={`sb-scrim ${open ? '' : 'is-out'}`}>
    <div className="sb-modal" data-frame="modal">
      <p style={{ padding: '16px 20px', fontSize: 16, fontWeight: 600, borderBottom: '1px solid var(--sb-border)' }}>Accept Recommendation</p>
      <div style={{ display: 'grid', gap: 20, padding: '20px' }} className="sb-body">
        <p>This will create the recommended detection rule and apply an Auto-Quarantine action. You’ll be able to edit the Rule at any time after it’s created.</p>
        <div style={{ display: 'grid', gap: 8 }}><span className="sb-label">Leave a comment (optional)</span><div className={`sb-textarea ${typing ? 'is-focus' : ''}`}>{typing ? <Typing text={note} run={typing} every={52} reduced={reduced} /> : 'Comment'}</div></div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 20px', borderTop: '1px solid var(--sb-border)' }}><span className="sb-btn is-secondary">Cancel</span><span className={`sb-btn ${pressed ? 'is-pressed' : ''}`} data-target="activate" data-aim="8">Accept &amp; Activate Rule</span></div>
    </div>
  </div>;
}

/** Read ADÉ's rule, then accept it. */
export default function JobReview() {
  const scene = useScene(timings, captions);
  const stage = useStage(WINDOW);
  const step = scene.step;
  const t = useTargets(step);
  const accepted = step >= 8;
  const modal = step >= 5 && step <= 7;
  // The page scrolls down to the hunt that tested the rule, then back up to accept it.
  const view = useShot(step === 1 ? 'hunt' : null, step === 1 ? frame(t.rect('hunt'), { ...stage.box, bottom: t.height }, { scale: 1, pad: 72, y: 'start' }) : null);
  // A phone holds one gentler view from Accept through the
  // confirmation, wide enough for both, so it doesn't pan between them; then the accepted rule at the top of the timeline.
  const head = t.rect('rec-head'), box = t.rect('modal');
  const review = head && box ? { x: box.x, y: Math.min(box.y, head.y), w: head.x + head.w - box.x } : null;
  const focus = step === 0 ? null : step === 1 ? onCard(t.rect('hunt'), view, 'start', 1.3) : step < 8 ? onCard(review, HOME, 'end', 1.2) : onCard(t.rect('accepted'), HOME);
  // The hand reads down the rule, accepts it, and ends on the live rule's own link. While the note is typed it stays where it clicked.
  const recs = t.rect('rec');
  const key = step === 3 || step === 4 ? 'accept' : step === 6 || step === 7 ? 'activate' : step === 9 ? 'rule' : null;
  const at = useCursor(step === 0 ? recs && { x: recs.x + recs.w * .32, y: recs.y + 210 } : key ? t.at(key) : null, view);
  return <SceneFrame scene={scene} stage={stage} focus={focus} title="the rule review" label="An ADÉ job page: the recommendation shows the rule's name, severity, description, labels, action and MQL. Scrolling down shows the hunt that tested it. Accept opens a confirmation, where the reviewer leaves a comment, then the rule is accepted and activated">
    <Camera view={view} width={stage.W} height={stage.box.height} cameraRef={t.ref} reduced={scene.reduced} page={t.height}>
      <Page crumbs={['Agents', 'ADÉ', job.subject]} left={JOB_LEFT} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 36, padding: '32px 40px 48px' }}>
        <JobHeading />
        <div className="sb-timeline">
          <TimelineItem open={accepted} icon="check" tone="success"><div data-frame="accepted"><Accepted by="Patrick Morgan" comment={note} hover={step === 9} /></div></TimelineItem>
          <TimelineItem icon="shield" tone={accepted ? undefined : 'active'}><div data-frame="rec"><Recommendation actions={!accepted} pressed={step === 4} /></div></TimelineItem>
          <TimelineItem icon="hunt"><HuntEntry /></TimelineItem>
          <TimelineItem icon="clipboard"><Worked /></TimelineItem>
          <TimelineItem icon="play"><Triggered /></TimelineItem>
        </div>
      </Page>
      <AcceptModal open={modal} pressed={step === 7} typing={step >= 5} reduced={scene.reduced} />
    </Camera>
    <Pointer at={at} visible pressing={step === 4 || step === 7} reduced={scene.reduced} />
  </SceneFrame>;
}
