import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './studio-case.css';

// How every agent learns the team's rules, drawn from Patrick's map of the internal Studio's agent setup (Drive:
// sublime-agent-rules.jpg; the archive's AGENTS.md and agent/rules/agent-architecture.md). Every coding agent the team uses (Codex,
// Claude Code, Grok Build, which was Cursor until November 30, 2026) is pointed at AGENTS.md by its own small file, named here by the agent rather than the file (Patrick, 2026-10-30). AGENTS.md which loads some rules on every task, opens others only when a task calls for them, and links skills for set
// procedures. File and skill names are the archive's.
// Liberties, for clarity: a last box stands for any other agent, since the setup works with whichever one reads AGENTS.md; each group shows three of its files (the archive has 5 always-loaded rules, 7 on-demand rules and 9
// skills), and the source's sub-groups (systems, platform and tools, workflow, setup) are folded into their parents.
const timings = [1200, 1400, 3800];
const captions = ['Every coding agent starts from the same place', 'AGENTS.md, the shared entry point', 'Rules load always, on demand, or as skills'];

// In the sheet's pixels: three columns, and the line each row sits on.
const COLS = [200, 560, 920], MID = COLS[1];
// The agents stand across the same width as the groups below them.
const agents = [['Claude Code', 155], ['Codex', 425], ['Grok Build', 695], ['Any other agent', 965]] as const;
const groups = [
  ['Always loaded', 'On every task', ['systems.md', 'fidelity.md', 'conventions.md']],
  ['On demand', 'When the task calls for it', ['product-prototyping.md', 'canvases.md', 'documents.md']],
  ['Skills', 'When an ask matches', ['critique-design', 'explore-designs', 'write-design-handoff']],
] as const;

// On a phone the agents stand two by two on one trunk, which goes on down to AGENTS.md and the groups, one under the other.
const TALL = { width: 440, height: 610 };
const PAIRS = [[116, 28], [324, 28], [116, 88], [324, 88]] as const;
const TRUNK = 220, ENTRY = 168, LIST = 272, GROUP = 103;

/** Every coding agent reads AGENTS.md, which loads rules always, on demand, or as skills. */
export default function RulesMap() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1120, sheet: true, tall: TALL });
  const step = scene.reduced ? 2 : scene.step, { tall } = stage;
  // Square turns, as the site's other line work: down to a shared line, along it, and down again.
  const elbow = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} V${(y1 + y2) / 2} H${x2} V${y2}`;
  const line = (d: string, on: boolean) => <path key={d} d={d} pathLength={1} className={on ? 'is-drawn' : ''} />;
  return <SceneFrame scene={scene} stage={stage} title="the agent rules map"
    label="Claude Code, Codex, Grok Build and any other coding agent all read AGENTS.md, the shared entry point. It loads some rules on every task, such as systems and conventions; opens others when a task calls for them, such as product prototyping; and links skills such as critique-design when an ask matches">
    <div className={`sd-map ${tall ? 'is-tall' : ''}`} style={{ height: stage.box.height }} aria-hidden="true">
      <svg viewBox={`0 0 ${stage.W} ${stage.box.height}`}>
        {tall ? <>
          {[54, 114].map(y => line(`M204 ${y} H236`, step >= 1))}
          {line(`M${TRUNK} 54 V${ENTRY}`, step >= 1)}
          {line(`M${TRUNK} ${ENTRY + 72} V${LIST}`, step >= 2)}
        </> : <>
          {agents.map(([, x]) => line(elbow(x, 126, MID, 190), step >= 1))}
          {COLS.map(x => line(elbow(MID, 262, x, 338), step >= 2))}
        </>}
      </svg>
      {agents.map(([name, x], i) => <span key={name} className={`cs-tile ${i === agents.length - 1 ? 'is-any' : ''}`} style={tall ? { left: PAIRS[i][0], top: PAIRS[i][1] } : { left: x, top: 74 }}>{name}</span>)}
      <span className={`cs-tile is-entry ${step >= 1 ? '' : 'is-off'}`} style={{ left: tall ? TRUNK : MID, top: tall ? ENTRY : 190 }}><b>AGENTS.md</b><small>The shared entry point</small></span>
      {groups.map(([title, when, files], i) => <div key={title} className={`sd-group ${step >= 2 ? '' : 'is-off'}`} style={tall ? { left: TRUNK, top: LIST + GROUP * i } : { left: COLS[i], top: 338 }}>
        <div><h3>{title}</h3>
        <p>{when}</p></div>
        <ul>{files.map(f => <li key={f}>{f}</li>)}</ul>
      </div>)}
    </div>
  </SceneFrame>;
}
