import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowDown01Icon, DashboardSquare01Icon, File01Icon, Menu01Icon, SquareIcon } from '@hugeicons/core-free-icons';
import { Camera, HOME, SceneFrame, Screens, useScene, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import { Filters, PrototypeCard, Rail, icon, type Prototype } from './StudioUI';
import logoLight from './assets/logo-light-mode.svg?url';
import logoDark from './assets/logo-dark-mode.svg?url';
import './studio-case.css';

// Day one, then today. The first gallery (Drive: sublime-humble-beginning.jpg) held one project, Agent Configuration, in a list view
// under a Sublime header; today's (Drive: sublime-team-prototypes.png) is the catalog every teammate publishes to, newest first,
// with team tabs. The scene goes from one to the other, and the window's title says when.
// Liberties: the first gallery's card is dated Jan 26, 2026; its meta.json reads 2025, a typo, since the initial commit names a model
// released in late 2025. Descriptions end where the screenshot's two-line clamp does.
const timings = [3000, 2600, 3800];
const captions = ['One project, in one folder', 'The whole product team publishes here', 'The whole product team publishes here'];

const today: Prototype[] = [
  { who: 'Patrick', title: 'Mailbox Takeover Signals', desc: 'Patrick’s simplified iteration of AJ’s Mailbox Takeover Signals, private beta first. Scaffolded…', date: 'Updated Oct 29, 2026' },
  { who: 'Joe', title: 'DLP Unblock Request Management', desc: 'Review outbound DLP unblock requests, inspect message details, and approve or deny individua…', date: 'Oct 27, 2026' },
  { who: 'Joe', title: 'Product Ideation Pilot', desc: 'Owner-scoped pilot for turning product feedback into approved briefs, concept rounds, solution…', date: 'Updated Oct 27, 2026' },
  { who: 'Ahry', title: 'Sub-org hub and parent org mode', desc: 'Private beta cut: the lean sub-organizations hub (license and trial visibility, single-org license…', date: 'Updated Oct 26, 2026' },
  { who: 'Ahry', title: 'Value Summary Report', desc: 'One-page monthly value summary a CISO sends to leadership. Each block answers a question…', date: 'Updated Oct 26, 2026' },
  { who: 'AJ', title: 'Mailbox Takeover Signals', desc: 'Identify potentially compromised mailboxes from mailbox-specific behavior and share risk…', date: 'Updated Oct 26, 2026' },
  { who: 'Joe', title: 'Link Preview: Failure State', desc: 'Final Design OS direction: clear reasons for URL preview failures, contextual retry, and collapsed…', date: 'Oct 26, 2026' },
  { who: 'Joe', title: 'MDV Link Text Mapping', desc: 'Identify the email link text behind each URL in Links in body and Link Preview. Focused on tick…', date: 'Oct 26, 2026' },
  { who: 'Joe', title: 'Activity Row Dialog', desc: 'Independent exploration of Patrick’s recipient activity row-click dialog. Close the dialog and…', date: 'Updated Oct 23, 2026' },
  { who: 'Samantha', title: 'Custom Training Builder', desc: 'Timeline editor for custom security awareness training. Add sections three ways: a custom…', date: 'Oct 23, 2026' },
  { who: 'Samantha', title: 'Phish Sims for Email Agents', desc: 'Agent campaign type in Phish Sims: pick mailboxes, send a link hidden from the human…', date: 'Oct 23, 2026' },
  { who: 'Samantha', title: 'Phishing Sim Post-Click', desc: 'Credential pages and attachment lures added to the current phishing sims campaign builder, wit…', date: 'Oct 23, 2026' },
];

const pages: [string, typeof SquareIcon][] = [
  ['Ade Design Future Wireframe', SquareIcon], ['Ade Design Launch', File01Icon], ['Ade Design', File01Icon], ['Ade Prototype', DashboardSquare01Icon],
  ['Asa Design Future Wireframe', SquareIcon], ['Asa Design Launch', File01Icon], ['Asa Design', File01Icon], ['Asa Prototype', DashboardSquare01Icon],
];

function FirstGallery() {
  return <div className="sc-first">
    <div className="sc-first-head">
      <img className="is-light" src={logoLight} alt="" /><img className="is-dark" src={logoDark} alt="" />
      <i />Design Prototypes
    </div>
    <div className="sc-first-body">
      <div className="sc-first-bar">Filter: <b>All authors {icon(ArrowDown01Icon, 14)}</b><span className="sc-views">1 projects <span style={{ display: 'inline-flex', border: '1px solid var(--sc-line)', borderRadius: 6, overflow: 'hidden' }}><span style={{ display: 'flex', padding: 6, background: '#3b82f6', color: '#fff' }}>{icon(Menu01Icon, 14)}</span><span style={{ display: 'flex', padding: 6, background: 'var(--sc-bg)' }}>{icon(DashboardSquare01Icon, 14)}</span></span></span></div>
      <div className="sc-first-card">
        <h3>Agent Configuration</h3>
        <p>Configuration interfaces for ASA (Automated Security Analyst) and ADE (Automated Detection Engineer) agents. Includes high-fidelity designs, launch views, and wireframes.</p>
        <small>Patrick &nbsp;•&nbsp; Jan 26, 2026</small>
        <hr />
        <p className="sc-pages">Pages</p>
        <ul>{pages.map(([t, i]) => <li key={t}><HugeiconsIcon icon={i} size={15} strokeWidth={1.5} />{t}</li>)}</ul>
      </div>
    </div>
  </div>;
}

function TodayGallery({ down, width, height, reduced }: { down: boolean; width: number; height: number; reduced: boolean }) {
  const t = useTargets(down ? 1 : 0);
  return <div className="sc-app">
    <Rail on="prototypes" />
    <div className="sc-main">
      <Camera view={down && t.height ? { x: 0, y: t.height - height, s: 1 } : HOME} width={width - 48} height={height} cameraRef={t.ref} reduced={reduced} page={t.height || height}>
        <div className="sc-gallery sd-gallery">
          <h2 className="sc-title">Prototypes</h2>
          <Filters />
          <div className="sc-grid">{today.map(p => <PrototypeCard key={p.who + p.title} p={p} />)}</div>
        </div>
      </Camera>
    </div>
  </div>;
}

/** Sublime's first gallery, then the team catalog today, scrolled to show there's more of it. */
export default function GalleryGrowth() {
  const scene = useScene(timings, captions);
  const first = scene.step === 0 && !scene.reduced;
  const stage = useStage({ wide: 1060, address: `Design Studio, ${first ? 'January' : 'October'} 2026` });
  const h = stage.box.height;
  return <SceneFrame scene={scene} stage={stage} title="the gallery, then and now"
    label="Sublime's Design Studio as first built, in January 2026: a list with one project, Agent Configuration, by Patrick. Then nine months later, in October: a catalog of prototypes from Patrick, Joe, Ahry, AJ and Samantha across product design, product management and creative, newest first">
    <div style={{ position: 'relative', height: h, overflow: 'hidden' }} aria-hidden="true">
      <Screens id={first ? 'first' : 'today'} load>
        {first ? <FirstGallery /> : <TodayGallery down={scene.step === 2 && !scene.reduced} width={stage.W} height={h} reduced={scene.reduced} />}
      </Screens>
    </div>
  </SceneFrame>;
}
