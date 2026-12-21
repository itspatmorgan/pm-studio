import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { DemoFrame, SceneFrame, Screens, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import { NativeStage } from '@unknown-arts/kit/case-study/NativeStage';
import { OsRail } from '../studio-case/StudioUI';
import { Doc, Nav } from './StudioShapes';
import '@unknown-arts/kit/case-study/case-study.css';
import '../studio-case/studio-case.css';
import './studio-shapes.css';

// One document, two ways in: the Echo app's project context (discovery/project-context.md) as the Studio renders it, and the
// same file in the Studio's source editor ("Edit source" in the file's menu: its path, Save and Done, then the Markdown with line
// numbers). People read and edit the page; agents read and write the same file. Lines are the file's own; the editor shows its first 28.
const source: string[] = [
  '---', 'studioId: 9jmjq17bwtce5tq6', 'title: Project Context',
  "description: The problem, working assumptions, and explorations behind Echo's feedback inbox.", 'toc: true', '---', '',
  '## The problem', '',
  'Customer feedback is scattered across email, chat, interviews, surveys, and support tickets. The team needs one place to capture it, see which accounts are asking and what they’re worth, and track what happens next.',
  '', "## Who it's for", '',
  '- **Sam, product lead:** triage new feedback and decide what goes on the roadmap.', '- **Support leads and account managers:** capture feedback quickly, wherever they hear it.', '- **Designers:** find patterns worth exploring.',
  '', '## Working assumptions', '',
  '- Items move through **New, Triaged, Planned, and Resolved**.', '- Status and priority help the team decide what to address.', '- Notes stay with the feedback item so its history stays together.', '- Every item belongs to an account, so revenue can inform priority.',
  '', '## Open questions', '',
  '- Where should filtering live?', '- When should customers hear back?', '- How long should resolved feedback remain visible?',
];

/** One line of Markdown, colored as the editor colors it: headings, bold markers and front matter keys. */
function Line({ text, front }: { text: string; front: boolean }) {
  if (text.startsWith('## ')) return <span className="md-h">{text}</span>;
  if (front && text.includes(': ')) { const at = text.indexOf(': '); return <><span className="md-key">{text.slice(0, at + 1)}</span>{text.slice(at + 1)}</>; }
  if (front) return <span className="md-mark">{text}</span>;
  const parts: ReactNode[] = [];
  text.split(/(\*\*[^*]+\*\*)/).forEach((part, i) => {
    if (part.startsWith('**')) parts.push(<span key={i}><span className="md-mark">**</span><b>{part.slice(2, -2)}</b><span className="md-mark">**</span></span>);
    else parts.push(part.startsWith('- ') ? <span key={i}><span className="md-mark">-</span>{part.slice(1)}</span> : part);
  });
  return <>{parts}</>;
}

export function Editor({ onDone }: { onDone?: () => void } = {}) {
  return <div className="ss-pane ss-editor">
    <header><code>src/prototypes/parker/echo-app/discovery/project-context.md</code><span className="ss-ed-btn is-disabled">Save</span><span className={`ss-ed-btn ${onDone ? 'is-pickable' : ''}`} onClick={onDone} data-hx="done">Done</span></header>
    <ol>{source.map((text, i) => <li key={i} className={i === 0 ? 'is-current' : ''}><span><Line text={text} front={i <= 5} /></span></li>)}</ol>
  </div>;
}

const timings = [4200, 4200];
const captions = ['The document as your team reads it', 'The same file as Markdown, for you and your agent'];
const views = ['Document', 'Markdown'];

/** The project context, read as a page, then as the Markdown file behind it. */
export default function StudioDocs() {
  const scene = useScene(timings, captions);
  const stage = useStage({ wide: 1120, height: 760 });
  const reduced = useReducedMotion();
  const step = scene.reduced ? 0 : scene.step;
  const bar = <div className="sc-era" role="group" aria-label="How to show the document">
    {views.map((v, i) => <button type="button" key={v} aria-pressed={step === i} onClick={() => scene.choose(i)}>
      {step === i && <motion.i className="sc-era-thumb" layoutId="ss-doc-thumb" transition={reduced ? { duration: 0 } : { type: 'spring', duration: .5, bounce: .12 }} />}
      <span><b>{v}</b></span>
    </button>)}
  </div>;
  const label = "The Echo app's project context in Design Studio, first as a rendered page with the problem, who it's for, working assumptions and open questions, then as the Markdown file behind it in the Studio's source editor";
  // Phones: the idea is the file, not the Studio around it, so the frame holds only the artifact pane, narrow enough that the page and
  // its Markdown read at a real size, and the toggle flips between them.
  if (stage.phone) return <DemoFrame scene={scene} title="the document and its Markdown" label={label} stage="ss-doc-stage">
    <div className="cs-stage-bar">{bar}</div>
    <div className="ss-doc-phone">
      <NativeStage width={440} height={600}>
        <div className="sc-os ss-os" aria-hidden="true">
          <div className="ss-panes"><Screens id={views[step]}>{step === 0 ? <Doc /> : <Editor />}</Screens></div>
        </div>
      </NativeStage>
    </div>
  </DemoFrame>;
  return <SceneFrame scene={scene} stage={stage} bar={bar} title="the document and its Markdown"
    label={label}>
    <div style={{ position: 'relative', height: stage.box.height }} aria-hidden="true">
      <div className="sc-os ss-os">
        <OsRail on="prototypes" />
        <Nav on="context" />
        <div className="ss-panes"><Screens id={views[step]}>{step === 0 ? <Doc /> : <Editor />}</Screens></div>
      </div>
    </div>
  </SceneFrame>;
}
