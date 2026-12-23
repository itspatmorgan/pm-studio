import { JOB_LEFT, Icon, JobHeading, Page, TimelineItem, TimelineTitle, Triggered, VerdictIcon, VerdictPanel, WINDOW, job } from './SublimeUI';
import { useEffect, useState } from 'react';
import { AdePrism } from './AdeWorking';
import { Camera, Expand, Pointer, SceneFrame, Screens, Typing, frame, onCard, useCursor, useScene, useShot, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import './sublime.css';

// The message detail page (patrick/ade-workflow user-reports, MessageDetailView and AdeStatusCard): ASA's verdict on a message no rule caught.
// `gap` is the page before ADÉ: a malicious verdict over an empty Matched Detection Rules section, and the way to coverage running through
// Send EML to Rule Editor into the Rule Editor. `handoff` adds ADÉ: Trigger ADÉ, then the job page while ADÉ works (InProgressTimelineItem
// over TriggeredTimelineItem).
// The sidebar keeps the source's order (MessageDetailSidebar): Review Status, Other, then the ADÉ card (AdeStatusCard), whose copy and
// states are the source's. Liberties taken for the case study: ASA's red banner is a tinted head; section headings sit flat on the page
// instead of in gray bars; Matched Detection Rules shows its empty state (the product hides the section when nothing matched); the
// Rule Editor is drawn for the story (the archive has no Rule Editor screen; the prototypes stop at its button), as a bare MQL editor
// with a rule begun by hand. Message and job copy are the prototype's sample data; the email is drawn as a payroll notice in the company's name.
type Variant = 'gap' | 'handoff';
const timings: Record<Variant, number[]> = {
  gap: [3000, 1500, 1100, 700, 4400],
  handoff: [2000, 1700, 1100, 700, 900, 1100, 1100, 700, 3800],
};
const captions: Record<Variant, string[]> = {
  gap: [
    'ASA marks the message malicious, and no rule caught it',
    'To cover it, someone opens the rule editor', 'To cover it, someone opens the rule editor', 'To cover it, someone opens the rule editor',
    'An engineer writes and tests the rule by hand',
  ],
  handoff: [
    'ADÉ waits on the same page as the verdict', 'ADÉ waits on the same page as the verdict',
    'One click starts ADÉ', 'One click starts ADÉ', 'One click starts ADÉ',
    'The job starts, with a link to its report', 'The job starts, with a link to its report', 'The job starts, with a link to its report',
    'The job page shows each step ADÉ takes',
  ],
};
const classifications = ['malicious', 'spam', 'graymail', 'benign'] as const;
// Liberty taken: the source's Other list (Send EML to Rule Editor, Send EML to Sublime, Send to ThreadSafe, Share feedback) is cut to the
// action the story needs and the last one.
const other = ['Send EML to Rule Editor', 'Share feedback'];

/** AdeStatusCard: ready to trigger, starting, then the running job with the way into its report. */
function AdeCard({ phase, pressed, viewPressed }: { phase: 'ready' | 'starting' | 'running'; pressed: boolean; viewPressed: boolean }) {
  return <section className="sb-sec" data-frame="ade-side">
    <p className="sb-sec-h"><span>ADÉ (Autonomous Detection Engineer)</span></p>
    <div className={`sb-ade-card ${phase !== 'ready' ? 'is-running' : ''}`}><div style={{ padding: 20 }}>
      <Expand open={phase !== 'running'}>
        <div style={{ display: 'grid', gap: 16, paddingBottom: 2 }}>
          <span className="sb-body">ADÉ recommends new Detection Rules for malicious, spam, or graymail messages that do not match any Detection Rules.</span>
          <span className={`sb-btn ${pressed ? 'is-pressed' : ''}`} data-target="trigger" data-aim="8" style={{ width: 'fit-content', opacity: phase === 'starting' ? .7 : 1 }}>{phase === 'starting' ? 'Starting ADÉ…' : 'Trigger ADÉ'}</span>
        </div>
      </Expand>
      <Expand open={phase === 'running'}>
        <div style={{ display: 'grid', gap: 16, paddingBottom: 2 }}>
          <span className="sb-body" style={{ display: 'grid', gap: 8 }}>
            <span className="sb-verdict">{Icon.progress}In Progress</span>
            <span className="sb-verdict">{Icon.stopwatch}Started on July 3, 2026 at 2:12 PM</span>
            <span className="sb-verdict">{Icon.user}Started by Patrick Morgan</span>
          </span>
          <span className={`sb-btn is-secondary ${viewPressed ? 'is-pressed' : ''}`} data-target="view-job" data-aim="8" style={{ width: 'fit-content' }}>View Report</span>
        </div>
      </Expand>
    </div></div>
  </section>;
}

/** The job page while ADÉ works. */
function JobInProgress({ reduced }: { reduced: boolean }) {
  return <Page crumbs={['Agents', 'ADÉ', job.subject]} left={JOB_LEFT} style={{ display: 'grid', gap: 40, padding: '40px 40px 48px' }}>
    <JobHeading status="running" />
    <div className="sb-timeline">
      <TimelineItem icon="spinner" tone="running">
        <div style={{ display: 'grid', gap: 16 }}>
          <TimelineTitle>ADÉ job in progress</TimelineTitle>
          <div className="sb-working"><div>
            <AdePrism reduced={reduced} />
            <span className="sb-working-text">ADÉ is working...</span>
            <span className="sb-btn is-secondary">Cancel</span>
          </div></div>
        </div>
      </TimelineItem>
      <TimelineItem icon="play"><Triggered when="Jul 3, 2026, 2:12 PM" /></TimelineItem>
    </div>
  </Page>;
}

/** The Rule Editor, drawn for the story: a rule started by hand. */
function RuleEditor({ run, reduced }: { run: boolean; reduced: boolean }) {
  // The second line is typed once the first is.
  const [second, setSecond] = useState(false);
  useEffect(() => { const timer = window.setTimeout(() => setSecond(run), 1100); return () => window.clearTimeout(timer); }, [run]);
  return <Page crumbs={['Detection Rules', 'Rule Editor']}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 32px' }}>
      <span style={{ whiteSpace: 'nowrap' }}><b style={{ fontSize: 18, fontWeight: 600 }}>Untitled rule</b><span className="sb-label" style={{ marginLeft: 10 }}>Draft</span></span>
      <span style={{ display: 'flex', gap: 8 }}><span className="sb-btn is-secondary">Test Rule</span><span className="sb-btn" style={{ opacity: .45 }}>Save Rule</span></span>
    </div>
    <div className="sb-editor-code">
      <span className="n">1</span><span><Typing text="type.inbound" run={run} reduced={reduced} />{!second && <span className="sb-caret" />}</span>
      <span className="n">2</span><span><span className="k"><Typing text="and " run={second} every={90} reduced={reduced} /></span>{second && <span className="sb-caret" />}</span>
      {Array.from({ length: 26 }, (_, i) => <span key={i} style={{ display: 'contents' }}><span className="n">{i + 3}</span><span /></span>)}
    </div>
  </Page>;
}

// A QR code as it looks: three finder squares, the timing lines, the small alignment square, and modules between them. The modules are a
// fixed scatter, not data, so scanning it leads nowhere.
const QR = 25;
const qrPath = (() => {
  const ring = (x: number, y: number, cx: number, cy: number) => Math.max(Math.abs(x - cx), Math.abs(y - cy));
  const dark = (x: number, y: number) => {
    for (const [cx, cy] of [[3, 3], [QR - 4, 3], [3, QR - 4]]) { const r = ring(x, y, cx, cy); if (r <= 4) return r !== 2 && r !== 4; }
    const align = ring(x, y, QR - 7, QR - 7);
    if (align <= 2) return align !== 1;
    if (x === 6 || y === 6) return (x + y) % 2 === 0;
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n) > .5;
  };
  let d = '';
  for (let y = 0; y < QR; y++) for (let x = 0; x < QR; x++) if (dark(x, y)) d += `M${x} ${y}h1v1h-1z`;
  return d;
})();

/** The reported email as its reader saw it: a payroll notice in the company's own letterhead, built around a QR code. Like any email it
 *  brings its own colors, so it's white in both themes, as the product shows it (EmailUserViewPreview). */
function PhishingEmail() {
  return <div className="sb-mail">
    <div className="sb-mail-brand"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 1l10 20h-6l-4-8.5L7 21H1z" fill="currentColor" /></svg><b>Acme</b><span>People &amp; Payroll</span></div>
    <div className="sb-mail-body">
      <p className="sb-mail-title">Verify your payroll profile</p>
      <div className="sb-mail-cols">
        <div className="sb-mail-copy">
          <p>Hi Alex,</p>
          <p>We’re updating direct deposit records before the July 15 pay cycle, and your profile still needs to be verified.</p>
          <p>Scan the code with your phone to confirm your deposit details by <b>Monday, July 6</b>. Profiles that aren’t verified may be paid late.</p>
        </div>
        <svg className="sb-mail-qr" viewBox={`0 0 ${QR} ${QR}`} shapeRendering="crispEdges" aria-hidden="true"><path d={qrPath} /></svg>
      </div>
      <dl className="sb-mail-facts"><div><dt>Employee</dt><dd>Alex Morgan</dd></div><div><dt>Pay date</dt><dd>July 15, 2026</dd></div><div><dt>Status</dt><dd>Not verified</dd></div></dl>
      <p>Thank you,<br />Acme Payroll Operations</p>
    </div>
    <div className="sb-mail-foot">Acme, Inc. · People &amp; Payroll<br />You’re receiving this because you’re enrolled in direct deposit. Please don’t reply to this email.</div>
  </div>;
}

/** The message page: ASA's verdict and the empty Matched Detection Rules on the left, the review sidebar on the right. */
function MessagePage({ gap, step }: { gap: boolean; step: number }) {
  const verdict = <VerdictPanel>
    <div style={{ display: 'grid', gap: 18, padding: '18px 24px 22px' }}>
      <div style={{ display: 'grid', gap: 6 }}>
        <span className="sb-label">ASA Executive Summary</span>
        <p className="sb-body" style={{ lineHeight: '22px' }}>This message impersonates Payroll Operations and urges the recipient to verify their payroll profile through an unfamiliar domain. The sender fails DMARC, does not align with the organization’s trusted HR infrastructure, and uses credential-harvesting language under the pretext of an upcoming pay cycle.</p>
      </div>
    </div>
  </VerdictPanel>;

  // Liberty taken: a short header names the email (subject, sender, recipient) above the verdict; the source page
  // opens on the verdict, with these fields in its details further down.
  const header = <header style={{ display: 'grid', gap: 8, gridColumn: '1 / -1' }} data-frame="head">
    <p style={{ fontSize: 22, fontWeight: 600, lineHeight: '30px', letterSpacing: '-.2px' }}>{job.subject}</p>
    <div className="sb-body" style={{ display: 'flex', flexWrap: 'wrap', columnGap: 28, rowGap: 4 }}>
      <span style={{ overflowWrap: 'anywhere' }}><span className="sb-label" style={{ marginRight: 8 }}>From</span>Payroll Operations &lt;payroll-verify@employee-benefits.co&gt;</span>
      <span><span className="sb-label" style={{ marginRight: 8 }}>To</span>alex.morgan@acme.com</span>
    </div>
  </header>;

  const matched = <section className="sb-sec">
    <p className="sb-sec-h">Matched Detection Rules (0)</p>
    <div className="sb-cells sb-verdict sb-body" data-frame="matched" style={{ justifyContent: 'center', gap: 8, padding: '22px 16px', color: 'var(--sb-weak)' }}>{Icon.bullseye}No Detection Rules matched this message group.</div>
  </section>;

  const content = <section className="sb-sec">
    <p className="sb-sec-h">Message Content</p>
    <div className="sb-cells">
      <div className="sb-tabs-row"><b>User View</b><span>Text View</span><span>HTML View</span><span>EML View</span><span>MDM View</span></div>
      <div className="sb-mail-well"><PhishingEmail /></div>
    </div>
  </section>;

  const side = <div style={{ display: 'grid', gap: 24, alignContent: 'start' }}>
    <section className="sb-sec">
      <p className="sb-sec-h">Review Status</p>
      <div className="sb-box" style={{ display: 'grid', gap: 16, padding: 16 }}>
        <div style={{ display: 'grid', gap: 8 }}><span className="sb-label">Review Status</span><span className="sb-pill is-outline" style={{ height: 24, fontSize: 12, width: 'fit-content' }}>⚠ Unreviewed</span></div>
        <div>
          <div style={{ borderRadius: 4, overflow: 'hidden', border: '1px solid var(--sb-border-strong)' }}>
            <div className="sb-list-row sb-label" style={{ height: 32 }}>Select Classification</div>
            {classifications.map(v => <div key={v} className="sb-list-row" style={{ borderTop: '1px solid var(--sb-border)' }}><span className="sb-verdict"><VerdictIcon verdict={v} />{v[0].toUpperCase() + v.slice(1)}</span>{Icon.chevron()}</div>)}
          </div>
        </div>
      </div>
    </section>
    <section className="sb-sec" data-frame="other">
      <p className="sb-sec-h">Other</p>
      <div className="sb-cells">
        {other.map((o, i) => <div key={o} className={`sb-list-row ${gap && i === 0 && step >= 2 ? 'is-hover' : ''} ${gap && i === 0 && step === 3 ? 'is-pressed' : ''}`} data-target={i === 0 ? 'editor' : undefined} data-aim="76" style={{ height: 40, padding: '0 16px', borderTop: i ? '1px solid var(--sb-border)' : undefined }}>{o}{Icon.chevron()}</div>)}
      </div>
    </section>
    {!gap && <AdeCard phase={step >= 5 ? 'running' : step === 4 ? 'starting' : 'ready'} pressed={step === 3} viewPressed={step === 7} />}
  </div>;

  return <Page crumbs={['User Reports', job.subject]} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 32, padding: '28px 32px 40px' }}>
    {header}
    <div style={{ display: 'grid', gap: 28, alignContent: 'start' }}>{verdict}{matched}{content}</div>
    {side}
  </Page>;
}

/** A message ASA called malicious that no rule caught, before ADÉ and with it. */
export default function MessageDetail({ variant }: { variant: Variant }) {
  const scene = useScene(timings[variant], captions[variant]);
  const stage = useStage(WINDOW);
  const step = scene.step;
  const t = useTargets(step);
  const gap = variant === 'gap';
  const editor = gap && step === 4;
  const jobPage = !gap && step >= 8;
  const box = { ...stage.box, bottom: t.height };

  // The camera only scrolls, at the page's own scale. It moves on steps of its own, and the pointer moves only once it has landed.
  // Gap: scroll down to the sidebar's Other section before the pointer comes in. Handoff: scroll to the ADÉ card.
  const shot = gap ? (step >= 1 && step <= 3 ? 'other' : null) : !jobPage && step >= 1 ? 'ade-side' : null;
  const view = useShot(shot, shot ? frame(t.rect(shot), box, { scale: 1, pad: 24, y: 'center' }) : null);
  // A phone crops to the sidebar section the step works in. The editor has no camera: the crop sits at its top left, where the rule is
  // typed. The job page shows whole, as does the email before the pointer comes in.
  const focus = editor ? { x: 0, y: 0 } : shot ? onCard(t.rect(shot), view) : null;
  // The hand starts beside what the first caption names, holds still while the page scrolls under it, then goes to what it clicks. A page
  // the click opens finds it where it was.
  const start = t.rect(gap ? 'matched' : 'head');
  const key = gap ? (step === 2 || step === 3 ? 'editor' : null) : step === 2 || step === 3 ? 'trigger' : step === 6 || step === 7 ? 'view-job' : null;
  const at = useCursor(step === 0 ? start && { x: start.x + start.w * (gap ? .82 : .6), y: start.y + start.h * (gap ? .55 : 2.2) } : key ? t.at(key) : null, view);

  return <SceneFrame scene={scene} stage={stage} focus={focus} title={gap ? 'the missed threat' : 'the handoff to ADÉ'} label={gap
    ? 'The message detail page: ASA rates a payroll phishing message malicious and Matched Detection Rules is empty; Send EML to Rule Editor opens the Rule Editor, where the rule is written by hand'
    : 'The same page with ADÉ in the sidebar under Review Status and Other: Trigger ADÉ starts a job, and View Report opens the job page, where ADÉ is working'}>
    <Screens load id={editor ? 'editor' : jobPage ? 'job' : 'message'}>
      {editor ? <RuleEditor run={editor} reduced={scene.reduced} /> : jobPage ? <JobInProgress reduced={scene.reduced} /> : <Camera view={view} width={stage.W} height={stage.box.height} cameraRef={t.ref} reduced={scene.reduced} page={t.height}>
        <MessagePage gap={gap} step={step} />
      </Camera>}
    </Screens>
    <Pointer at={at} visible pressing={step === 3 || (!gap && step === 7)} reduced={scene.reduced} />
  </SceneFrame>;
}
