import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkCircle02Icon, Clock01Icon, File01Icon, Folder01Icon, GitPullRequestIcon } from '@hugeicons/core-free-icons';
import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './studio-case.css';

// Why a dozen people can push to one codebase without breaking each other's work (archive: agent/rules/contributor-scope.md, and the
// Maven talk). Each contributor owns a folder under src/prototypes; the agent knows who you are from your Git identity and keeps
// your work there. A check on every pull request auto-approves one whose files all sit in its author's scope; a change to shared
// code (the product components, the Studio itself) waits for a review. The approval text is the bot's own, from Joe's pull request
// (Drive: sublime-pull-request-joe.jpg); the review text is the same check's out-of-scope message (archive: .github/workflows/scope-approval.yml). button.tsx stands for any shared file; the folder list is trimmed to four people. Drawn as a diagram rather than a copy of GitHub, which is not Patrick's UI.
const timings = [2200, 3000, 3200];
const captions = ['Each contributor works in a folder of their own', 'Changes inside it are approved on their own', 'Changes to shared code wait for a review'];

const tree: { name: string; depth: number; kind: 'folder' | 'file'; who?: string }[] = [
  { name: 'src/prototypes/', depth: 0, kind: 'folder' },
  { name: 'patrick/', depth: 1, kind: 'folder', who: 'patrick' },
  { name: 'joe/', depth: 1, kind: 'folder', who: 'joe' },
  { name: 'ahry/', depth: 1, kind: 'folder', who: 'ahry' },
  { name: 'samantha/', depth: 1, kind: 'folder', who: 'samantha' },
  { name: 'src/product/components/', depth: 0, kind: 'folder' },
  { name: 'button.tsx', depth: 1, kind: 'file' },
  { name: 'src/studio/', depth: 0, kind: 'folder' },
];

const ROW = 42, BREAK = 20;
/** Where each row sits, with a break before each root after the first. */
const tops = tree.reduce<number[]>((list, row, i) => [...list, i === 0 ? 0 : list[i - 1] + ROW + (row.depth === 0 ? BREAK : 0)], []);
const TREE = tops[tops.length - 1] + ROW;
// On a phone what the check says goes under the folder it's about, and the rows below make room for it as it's drawn.
const TALL = { width: 440, height: 560 }, NOTE = 78;
const changes = [
  { row: tree.findIndex(r => r.who === 'joe'), title: 'Joe’s pull request', verdict: 'Auto-approved', ok: true, text: 'All changed files are within joe’s owned scope (prototypes + owned tools). Auto-approved — you can merge when status checks pass.' },
  { row: tree.findIndex(r => r.name === 'button.tsx'), title: 'A change to a shared component', verdict: 'Waiting for review', ok: false, text: 'This PR includes files outside the author’s owned scope. A maintainer review is required before merging.' },
];

/** Contributor folders, and what the check says of a pull request: each is drawn out from the folder it changes. */
export default function ScopeCheck() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1120, sheet: true, tall: TALL });
  const step = scene.reduced ? 2 : scene.step, { tall } = stage;
  const top = (i: number) => tops[i] + (tall ? changes.filter((c, n) => step > n && c.row < i).length * NOTE : 0);
  return <SceneFrame scene={scene} stage={stage} title="the scope check"
    label="Each contributor owns a folder under src/prototypes. A pull request from Joe that only changes files in his folder is auto-approved by a check: all changed files are within Joe's owned scope. A change to shared product components waits for a review">
    <div className={`sd-scope ${tall ? 'is-tall' : ''}`} style={{ height: stage.box.height }} aria-hidden="true">
      <div className="sd-scope-in" style={{ height: TREE + (tall ? NOTE * 2 : 0) }}>
        {tree.map((row, i) => {
          const n = changes.findIndex(c => c.row === i);
          return <div key={row.name} className={`sd-row ${n >= 0 && step > n ? 'is-changed' : ''}`} style={{ top: top(i), height: ROW, paddingLeft: 12 + row.depth * 26 }}>
            <HugeiconsIcon icon={row.kind === 'folder' ? Folder01Icon : File01Icon} size={18} strokeWidth={1.5} />{row.name}
          </div>;
        })}
        {changes.map((c, n) => <div key={c.title} className={`sd-change ${step > n ? 'is-drawn' : ''}`} style={{ top: top(c.row) + (tall ? ROW : 0) }}>
          {!tall && <i style={{ top: ROW / 2 }} />}
          <div>
            <h3 style={{ height: tall ? undefined : ROW }}><HugeiconsIcon icon={GitPullRequestIcon} size={19} strokeWidth={1.6} />{c.title}<span><HugeiconsIcon icon={c.ok ? CheckmarkCircle02Icon : Clock01Icon} size={16} strokeWidth={1.7} />{c.verdict}</span></h3>
            {!tall && <p>{c.text}</p>}
          </div>
        </div>)}
      </div>
    </div>
  </SceneFrame>;
}
