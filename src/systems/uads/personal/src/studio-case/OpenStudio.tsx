import {
  ArrowDown01Icon, ArrowRight01Icon, CodeIcon, CursorInWindowIcon, File01Icon, FileEditIcon, Flowchart01Icon,  
  Link01Icon, MoreHorizontalIcon, PaintBoardIcon, PlusSignIcon, Presentation01Icon, Search01Icon, Shapes01Icon,
} from '@hugeicons/core-free-icons';
import { HOME, Pointer, SceneFrame, useCursor, Screens, useScene, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import { OsRail, icon } from './StudioUI';
import { EchoMark, Logo, PriorityIcon, StatusLabel } from '../design-studio/StudioShapes';
import './studio-case.css';

// The open-source Studio, rebuilt from scratch (itspatmorgan/design-studio). Its home (platform/app/pages/home) lists the latest
// prototypes and the systems; a prototype opens with its artifacts in the section nav: the app's views, their states, and the
// discovery work behind them (the Echo app sample, prototypes/parker/echo-app). Any view turns lo-fi from the file
// tree's menu ("Make lo-fi"), which draws it in grayscale with handwritten type (modules/view/lofi.css).
// Copy, names and sample data are the product's (Drive: 02-home.png, 12-view-feedback-inbox.png). Liberties: the context menu shows
// three of its items; the inbox shows five of its twelve rows.
const says = ['The open-source Studio: prototypes and systems in one place', 'A prototype keeps its screens, states and discovery side by side', 'Any screen switches to lo-fi from its menu'];
const steps: { say: number; page: 'home' | 'proto'; to?: 'inbox' | 'view' | 'lofi'; press?: boolean; menu?: boolean; lofi?: boolean; ms: number }[] = [
  { say: 0, page: 'home', ms: 1500 }, { say: 0, page: 'home', to: 'inbox', ms: 1100 }, { say: 0, page: 'home', to: 'inbox', press: true, ms: 700 },
  { say: 1, page: 'proto', ms: 2400 }, { say: 2, page: 'proto', to: 'view', ms: 1100 }, { say: 2, page: 'proto', to: 'view', press: true, ms: 700 },
  { say: 2, page: 'proto', menu: true, to: 'lofi', ms: 1300 }, { say: 2, page: 'proto', menu: true, to: 'lofi', press: true, ms: 700 },
  { say: 2, page: 'proto', lofi: true, ms: 3600 },
];
const timings = steps.map(s => s.ms), captions = steps.map(s => says[s.say]);

const rows = [
  ['Slack alerts for high-value accounts', 'Chat', 'Arcadia Bank', '$18.9k', 'high', 'new'],
  ['Export to CSV is missing columns', 'Email', 'Northwind Labs', '$4.2k', 'high', 'new'],
  ['Dark mode makes the status badges hard to read', 'Chat', 'Brightline', '$1.9k', 'medium', 'triaged'],
  ['Search should look inside the description', 'Survey', 'Fieldnote', '$860', 'medium', 'new'],
  ['Let me bulk-assign items to a teammate', 'Interview', 'Kestrel Health', '$12.4k', 'high', 'planned'],
] as const;

function Home({ hover }: { hover: boolean }) {
  const item = (i: typeof Shapes01Icon, name: string, who?: string, target?: string, on = false) => <div className={`sc-os-item ${on ? 'is-hover' : ''}`} data-target={target} data-aim="120">
    <span className="sc-os-icon">{icon(i, 15)}</span>{name}{who && <small>{who}</small>}
  </div>;
  return <div className="sc-main"><div className="sc-os-home">
    <h1>Design Studio</h1>
    <div className="sc-os-panel">
      <div className="sc-os-search">{icon(Search01Icon, 16)}Search the studio<kbd>⌘K</kbd></div>
      <div className="sc-os-group">
        <p>Latest prototypes {icon(ArrowRight01Icon, 12)}</p>
        {item(CursorInWindowIcon, 'Echo website', 'Parker')}
        {item(CursorInWindowIcon, 'Echo app', 'Parker', 'inbox', hover)}
      </div>
      <div className="sc-os-group" style={{ paddingTop: 4 }}>
        <p>Systems {icon(ArrowRight01Icon, 12)}</p>
        {item(Shapes01Icon, 'Marketing')}
        {item(Shapes01Icon, 'Product')}
      </div>
    </div>
  </div></div>;
}

function Prototype({ lofi, menu, pick }: { lofi: boolean; menu: boolean; pick: boolean }) {
  const li = (i: typeof CodeIcon, t: string, cls = '', target?: string) => <li className={cls} data-target={target} data-aim="22">{icon(i, 14)}{t}</li>;
  return <>
    <aside className="sc-side" style={{ width: 226 }}>
      <h4 style={{ display: 'flex', justifyContent: 'space-between' }}>Echo app <span style={{ color: 'var(--os-weak)' }}>{icon(MoreHorizontalIcon, 15)}</span></h4>
      <p style={{ padding: '4px 8px 0', fontSize: 12.5, color: 'var(--os-weak)' }}>System · Product ↗</p>
      <h5>Artifacts</h5>
      <ul>
        {li(File01Icon, 'About This Prototype')}
        {li(Presentation01Icon, 'Eng Handoff')}
        <li className="is-group">{icon(ArrowDown01Icon, 13)}App</li>
        {li(CodeIcon, 'Overview', 'is-child')}
        {li(CodeIcon, 'Feedback Inbox', 'is-child is-on', 'view')}
        {li(CodeIcon, 'Feedback Detail', 'is-child')}
        <li className="is-group">{icon(ArrowDown01Icon, 13)}States</li>
        <li className="is-child is-group">{icon(ArrowDown01Icon, 13)}Inbox</li>
        {['Open Issues', 'Empty', 'No Matches', 'New Feedback'].map(t => <li key={t} className="is-child" style={{ paddingLeft: 54 }}>{icon(CodeIcon, 14)}{t}</li>)}
        <li className="is-group">{icon(ArrowDown01Icon, 13)}Discovery</li>
        {li(CodeIcon, 'Lo-fi Inbox', 'is-child')}
        {li(Presentation01Icon, 'Breadboard', 'is-child')}
        {li(Flowchart01Icon, 'Feedback Flow', 'is-child')}
        {li(File01Icon, 'Project Context', 'is-child')}
      </ul>
    </aside>
    <div className={`sc-menu ${menu ? '' : 'is-off'}`} style={{ left: 200, top: 222 }}>
      <div>{icon(FileEditIcon, 15)}Edit source</div>
      <div>{icon(Link01Icon, 15)}Copy link</div>
      <hr />
      <div className={pick ? 'is-hover' : ''} data-target="lofi" data-aim="22">{icon(PaintBoardIcon, 15)}Make lo-fi</div>
    </div>
    <div className={`sc-echo ${lofi ? 'is-lofi' : ''}`}>
      <div className="sc-echo-top">
        <b><i><EchoMark size={15} /></i>Echo</b><nav><span>Overview</span><span className="is-on">Feedback inbox<small>12</small></span></nav>
        <span style={{ marginLeft: 'auto' }}>Reset sample data</span><span className="sc-echo-pm">SR</span>
      </div>
      <div className="sc-echo-body">
        <div className="sc-echo-head">
          <h2>Feedback inbox</h2>
          <span className="sc-echo-btn">{icon(PlusSignIcon, 14)}New feedback</span>
        </div>
        <div className="sc-echo-tabs"><span className="is-on">All</span><span>New</span><span>Triaged</span><span>Planned</span><span>Resolved</span></div>
        <div className="sc-echo-table">
          <div className="sc-echo-row is-head"><span /><span>Feedback</span><span>Status</span><span>Customer</span><span>MRR</span></div>
          {rows.map(([title, via, company, mrr, priority, status]) => <div className="sc-echo-row" key={title}>
            <PriorityIcon value={priority} />
            <span className="sc-echo-title"><b>{title}</b><small>via {via}</small></span>
            <StatusLabel value={status} />
            <span className="sc-echo-customer"><Logo company={company} />{company}</span><span>{mrr}</span>
          </div>)}
        </div>
      </div>
    </div>
  </>;
}

/** The open-source Studio: its home, the Echo app sample prototype, and a view made lo-fi. */
export default function OpenStudio() {
  const scene = useScene(timings, captions);
  const stage = useStage({ wide: 1080, address: 'localhost:5173' });
  const { page, to, press, menu = false, lofi = false } = steps[scene.step];
  const t = useTargets(scene.step);
  const at = useCursor(to ? t.at(to) : null, HOME);
  return <SceneFrame scene={scene} stage={stage} title="the open-source Studio" focus={scene.step >= 4 ? { x: 0, y: 80, w: 760, align: 'start', zoom: 1.3 } : null}
    label="The open-source Design Studio: a home that lists the latest prototypes and the systems; the Echo app sample prototype, with its views, states and discovery work in a sidebar beside a working inbox; then the same inbox switched to lo-fi, in grayscale with handwritten type">
    <div ref={t.ref} style={{ position: 'relative', height: stage.box.height }} aria-hidden="true">
      <div className="sc-os">
        <OsRail on={page === 'proto' ? 'prototypes' : 'home'} />
        <Screens id={page} load>
          <div style={{ position: 'relative', display: 'flex', height: stage.box.height, width: stage.W - 48 }}>
            {page === 'proto' ? <Prototype lofi={lofi} menu={menu} pick={menu} /> : <Home hover={to === 'inbox'} />}
          </div>
        </Screens>
      </div>
    </div>
    <Pointer at={at} visible pressing={!!press} reduced={scene.reduced} />
  </SceneFrame>;
}
