import { Panel } from '@unknown-arts/kit/case-study/ProjectCardStage';
import { Typing, useScene } from '@unknown-arts/kit/case-study/scene';
import { Plate, usePlate } from './Plate';

// One file, two readers: the Echo app's project context (discovery/project-context.md). The Markdown is in front, where an agent writes it,
// and the document it makes is behind, where a team reads it. The agent adds the file's last open question, and it's on the page.
const questions = ['Where should filtering live?', 'When should customers hear back?', 'How long should resolved feedback remain visible?'];
const timings = [2400, 2400, 4200];
const captions = ['The document, as your team reads it', 'Your agent writes in the same file', 'And it’s on the page'];

export default function Thinking() {
  const scene = useScene(timings, captions);
  const plate = usePlate();
  const step = scene.reduced ? 2 : scene.step;
  return <Plate scene={scene} plate={plate} title="the document and its Markdown"
    label="The Echo app’s project context, twice: the rendered document a team reads, and in front of it the Markdown file it comes from. A third open question is typed into the file and appears in the document">
    <Panel at="sg-doc" className="sg-doc-in">
      <h4>Project Context</h4>
      <p className="is-lead">The problem, working assumptions, and explorations behind Echo’s feedback inbox.</p>
      <h5>Open questions</h5>
      <ul>{questions.map((q, i) => <li key={q} className={i === 2 ? `is-new ${step === 2 ? 'is-on' : ''}` : ''}><span>{q}</span></li>)}</ul>
    </Panel>
    <Panel front at="sg-md" className="sg-md-in">
      <header>project-context.md</header>
      <ol>
        <li><b>## Open questions</b></li>
        <li />
        {questions.map((q, i) => <li key={q} className={i === 2 && step >= 1 ? 'is-current' : ''}>
          {(i < 2 || step >= 1) && <span><i>-</i> {i < 2 ? q : <Typing text={q} run={step >= 1} every={34} reduced={scene.reduced || step === 2} />}{i === 2 && step === 1 && <em />}</span>}
        </li>)}
      </ol>
    </Panel>
  </Plate>;
}
