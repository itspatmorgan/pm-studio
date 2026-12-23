import { ART, CheckCircle, Icon, Page, StatusPill, VerdictLabel, WINDOW, type Status } from './SublimeUI';
import { Camera, HOME, SceneFrame, onCard, useScene, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import './sublime.css';

// The ADÉ page with data (patrick/mttc ade-states/active): the agent header and its jobs, most of them started and accepted by ADÉ.
// Rows are sample data from the prototypes' job lists; one of the visible rows was started by a person, so the list shows people start
// jobs too, not only ADÉ. The Performance tiles are neutral sample values for one team's 30 days, sized to
// agree with the stated outcome (under 2 hours on average): they are placeholders, not Sublime's figures.
// Nobody touches the page: the job at the top of the list finishes and its rule is accepted, then the tiles that a finished job counts
// toward (its time, the hours it saved) move. Attacks Blocked stays: the new rule has yet to block anything. The job started an hour or
// so ago, in keeping with the average above it.
const timings = [2200, 1700, 3600];
const captions = ['ADÉ at work on the latest missed threat', 'Its rule is accepted, and the average time to cover a threat drops to 1.6 hours', 'Its rule is accepted, and the average time to cover a threat drops to 1.6 hours'];
const tiles = [
  { before: '1.7 hrs', value: '1.6 hrs', label: 'Time to Coverage' },
  { before: '238', value: '240', label: 'Hours Saved' },
  { before: '1.2k', value: '1.2k', label: 'Attacks Blocked' },
];
const jobs: { subject: string; verdict: 'malicious' | 'spam' | 'graymail'; by: string; started: string; status: Status | null }[] = [
  { subject: 'Invoice payment confirmation required today', verdict: 'malicious', by: 'ADÉ', started: '1h ago', status: null },
  { subject: 'Benefits enrollment form from rare sender', verdict: 'graymail', by: 'ADÉ', started: '18h ago', status: 'auto' },
  { subject: 'DocuSign: updated employee handbook signature request', verdict: 'spam', by: 'Patrick Morgan', started: '1d ago', status: 'accepted' },
  { subject: 'Action required: payroll profile verification', verdict: 'malicious', by: 'ADÉ', started: '1d ago', status: 'review' },
  { subject: 'Calendar invite with external benefits link', verdict: 'spam', by: 'Patrick Morgan', started: '1d ago', status: 'rejected' },
  { subject: 'Urgent wire transfer details for review', verdict: 'malicious', by: 'ADÉ', started: '2d ago', status: 'auto' },
  { subject: 'Shared voicemail transcript is ready', verdict: 'graymail', by: 'Fatima Al-Sayed', started: '12d ago', status: 'accepted' },
  { subject: 'Payroll QR credential harvest report', verdict: 'malicious', by: 'ADÉ', started: '15d ago', status: 'auto' },
];
// Each column fits its widest content (header or value) with a little air; the subject takes what is left, so fewer subjects are cut.
const cols = 'minmax(0, 1fr) 96px 112px 64px 108px 144px';

function Report({ done = false }: { done?: boolean }) {
  return <span className="sb-verdict">{done ? <CheckCircle size={13} color="var(--sb-button)" /> : <span className="sb-spin" style={{ display: 'inline-flex' }}>{Icon.progress}</span>}{done ? 'Completed' : 'In Progress'}</span>;
}

/** The agent's work, to monitor and steer. */
export default function AdeJobs() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage(WINDOW);
  const step = scene.step;
  const t = useTargets(step);
  const finished = step >= 1;
  const row = (job: typeof jobs[number]) => <div key={job.subject} className="sb-row" style={{ gridTemplateColumns: cols }}>
    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.subject}</span>
    <VerdictLabel verdict={job.verdict} />
    <span>{job.by}</span>
    <span>{job.started}</span>
    {job.status ? <><Report done /><span><StatusPill status={job.status} /></span></> : <>
      <span className="sb-pc-swap"><span className={finished ? '' : 'is-on'}><Report /></span><span className={finished ? 'is-on' : ''}><Report done /></span></span>
      <span className="sb-pc-swap" data-frame="finished"><span className={finished ? '' : 'is-on'}>—</span><span className={`sb-pc-done ${finished ? 'is-on' : ''}`}><StatusPill status="auto" /></span></span>
    </>}
  </div>;
  return <SceneFrame scene={scene} stage={stage} focus={step === 1 ? onCard(t.rect('finished'), HOME, 'end') : step >= 2 ? onCard(t.rect('tiles'), HOME) : null} title="the ADÉ page" label="The ADÉ page: Performance shows 1.6 hrs Time to Coverage, 240 Hours Saved and 1.2k Attacks Blocked; below it, in the jobs list, a job in progress finishes and its rule is auto-accepted, above jobs whose rules were auto-accepted, accepted, rejected or are waiting for review">
    <Camera view={HOME} width={stage.W} height={stage.box.height} cameraRef={t.ref} reduced={scene.reduced}>
          <Page crumbs={['Agents', 'ADÉ']} style={{ padding: '28px 32px 0' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
              <span style={{ display: 'grid', placeItems: 'center', flexShrink: 0, width: 64, height: 64, border: '1px solid var(--sb-border)', borderRadius: 4, background: 'var(--sb-card)' }}><img src={ART.adeMark} alt="" draggable={false} style={{ width: 62 }} /></span>
              <div style={{ flex: 1, paddingTop: 6 }}>
                <p className="sb-h">ADÉ (Autonomous Detection Engineer)</p>
                <p className="sb-body" style={{ fontWeight: 500, marginTop: 4 }}>Creates detections tailored to your environment.</p>
              </div>
              <span className="sb-btn is-secondary">Go to Settings</span>
            </div>
            <p style={{ marginTop: 28, fontSize: 14, fontWeight: 600 }}>Performance <span className="sb-label" style={{ fontWeight: 400, marginLeft: 4 }}>(Last 30 days)</span></p>
            <div style={{ display: 'flex', marginTop: 10 }} data-frame="tiles">
              {tiles.map((tile, i) => <div key={tile.label} className="sb-tile" style={{ position: 'relative', marginLeft: i ? -1 : 0 }}>{step >= 2 && tile.before !== tile.value ? <p key="after" className="sb-moved">{tile.value}</p> : <p key="before">{tile.before}</p>}
                <span className="sb-label" style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, whiteSpace: 'nowrap' }}>{tile.label}<span style={{ display: 'inline-flex' }}>{Icon.info}</span></span>
              </div>)}
            </div>
            <div style={{ display: 'grid', gap: 8, marginTop: 32 }} data-frame="jobs">
              <p style={{ fontSize: 14, fontWeight: 600 }}>Jobs</p>
              <span className="sb-filter">Recommendation Status<span>All</span></span>
            </div>
            <div style={{ marginTop: 12, border: '1px solid var(--sb-border)', borderRadius: 4, background: 'var(--sb-card)' }}>
              <div className="sb-row is-head" style={{ gridTemplateColumns: cols }}>
                {['Message Subject', 'ASA Verdict', 'Started By', 'Started', 'Report Status', 'Recommendation Status'].map(h => <span key={h} data-frame={h === 'Started By' ? 'started-by' : undefined}>{h}</span>)}
              </div>
              {jobs.map(row)}
            </div>
          </Page>
    </Camera>
  </SceneFrame>;
}
