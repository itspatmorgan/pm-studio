import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './expansion.css';

// The Agent Processing section as one live diagram: the source's twelve frames (001–005, 100–102, 200–202, 000) become steps, and each
// part moves, stretches or fades between its places in them. Redrawn to the sheet's shape and in its line work: the clouds sit straight
// above and below the agent, and each collector's data goes out and comes back on lines of its own.
type State = { title: ReactNode; agent: 0 | 1 | 2 | 3; top: number; bottom: number };
const incoming = <>Collect <b>incoming</b> data</>, outgoing = <>Collect <b>outgoing</b> data</>;
const states: State[] = [
  { title: 'Requests enter', agent: 0, top: 0, bottom: 0 },
  { title: 'Responses flow back', agent: 0, top: 0, bottom: 0 },
  { title: 'Agent intercepts both sides', agent: 1, top: 0, bottom: 0 },
  { title: 'Agent phases', agent: 2, top: 0, bottom: 0 },
  { title: 'Agent sub-phases', agent: 3, top: 0, bottom: 0 },
  { title: incoming, agent: 3, top: 1, bottom: 0 },
  { title: incoming, agent: 3, top: 2, bottom: 0 },
  { title: outgoing, agent: 3, top: 2, bottom: 1 },
  { title: outgoing, agent: 3, top: 2, bottom: 2 },
  { title: 'Agent processing flow', agent: 3, top: 2, bottom: 2 },
];
const timings = states.map((_, i) => (i === states.length - 1 ? 4200 : 1800));
const chapters = ['A request goes to the server, and the response comes back', 'A request goes to the server, and the response comes back', 'The agent sits between client and server',
  'The agent works in phases before and after the server', 'The agent works in phases before and after the server', 'A collector sends incoming data to the cloud and back',
  'A collector sends incoming data to the cloud and back', 'A second collector does the same for outgoing data', 'A second collector does the same for outgoing data', 'The full agent processing flow'];
// Titles that repeat across steps share one element, so they hold still instead of changing into themselves.
const titles = [0, 1, 2, 3, 4, 5, 5, 7, 7, 9];

const show = (on: boolean, extra: CSSProperties = {}): CSSProperties => ({ opacity: on ? 1 : 0, ...extra });
/** A straight run of line, and the head at its end: two boxes, so their lengths and places can move. */
const Run = ({ from, to, on = true, dashed = false }: { from: [number, number]; to: [number, number]; on?: boolean; dashed?: boolean }) => {
  const across = from[1] === to[1];
  const style = across ? { left: Math.min(from[0], to[0]), width: Math.abs(to[0] - from[0]), top: from[1] } : { left: from[0], top: Math.min(from[1], to[1]), height: Math.abs(to[1] - from[1]) };
  return <i className={`xp-run ${across ? 'is-across' : 'is-down'} ${dashed ? 'is-dashed' : ''}`} style={show(on, style)} />;
};
const Head = ({ at, dir, on = true }: { at: [number, number]; dir: 'right' | 'left' | 'up' | 'down'; on?: boolean }) => <i className={`xp-point is-${dir}`} style={show(on, { left: at[0], top: at[1] })} />;
const Part = ({ x, y, w, h, on = true, className = '', children }: { x: number; y: number; w: number; h: number; on?: boolean; className?: string; children?: ReactNode }) =>
  <div className={`xp-part ${className}`} style={show(on, { left: x, top: y, width: w, height: h })}>{children}</div>;

// The sheet is 1240 × 698. The request runs along one line and the response along another, with the agent across both.
const IN = 262, OUT = 436, CLIENT = 128, SERVER = 1112, LEFT = 390, RIGHT = 850, TOP = 189, BOTTOM = 509, MID = 620;

// On a phone it's stood on end, 520 × 640: the request goes down one side of the agent to the server, the response comes back up the
// other, and each side's data goes out to a cloud beside it.
const TALL = { width: 520, height: 640 };
const DOWN = 190, UP = 330, CX = 260, TOP_T = 200, END_T = 488, WEST = 116, EAST = 404;

/** How a request moved through the agent, and where data was collected on each side. */
export default function AgentFlow() {
  const scene = useScene(timings, chapters);
  const stage = useStage({ wide: 1240, sheet: true, tall: TALL });
  // On restart, jump to the first frame without transitions, then let later steps move.
  const [jump, setJump] = useState(false);
  useLayoutEffect(() => {
    if (scene.step !== 0) return;
    setJump(true);
    let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => setJump(false)); });
    return () => cancelAnimationFrame(id);
  }, [scene.step]);
  const s = states[scene.step];
  const agent = s.agent > 0, phases = s.agent >= 2, full = s.agent === 3, back = scene.step > 0;
  // Without an agent, a line is one run from end to end; with one, it stops at the agent's edge.
  const near = agent ? LEFT : MID, far = agent ? RIGHT : MID;
  const chip = (text: string, x: number, w: number, y: number, on: boolean, main = false) => <Part x={x} y={y - 20} w={w} h={40} on={on} className={`xp-stage ${main ? 'is-main' : ''}`}>{text}</Part>;
  const words = titles.map((t, i) => titles.indexOf(t) === i && <p key={i} className={titles[scene.step] === t ? 'is-on' : ''}>{states[t].title}</p>);
  const upright = () => {
    const near = agent ? TOP_T : 344, far = agent ? END_T : 344;
    const chip = (text: string, x: number, y: number, on: boolean, main = false) => <Part x={x - 60} y={y - 20} w={120} h={40} on={on} className={`xp-stage ${main ? 'is-main' : ''}`}>{text}</Part>;
    return <div className={`xp-flow is-tall ${jump ? 'is-jump' : ''}`} aria-hidden="true">
      {words}
      <Run from={[DOWN, 130]} to={[DOWN, near]} /><Head at={[DOWN, TOP_T]} dir="down" on={agent} />
      <Run from={[DOWN, far]} to={[DOWN, 554]} /><Head at={[DOWN, 558]} dir="down" />
      <Run from={[UP, 558]} to={[UP, far]} on={back} /><Head at={[UP, END_T]} dir="up" on={agent} />
      <Run from={[UP, near]} to={[UP, 134]} on={back} /><Head at={[UP, 130]} dir="up" on={back} />
      <Part x={136} y={78} w={248} h={52}>Client</Part>
      <Part x={136} y={558} w={248} h={52}>Server</Part>
      <Part x={DOWN - 54} y={(agent ? 163 : 344) - 17} w={108} h={34} className="is-message">Request</Part>
      <Part x={UP - 54} y={(agent ? 525 : 344) - 17} w={108} h={34} on={back} className="is-message">Response</Part>
      <Part x={WEST} y={TOP_T} w={EAST - WEST} h={END_T - TOP_T} on={agent} className="is-agent" />
      <span className="xp-flow-name" style={show(agent, { top: 226 })}>Agent</span>
      {chip('Pre-early', DOWN, 274, full)}{chip('Pre', DOWN, 334, phases, true)}{chip('Pre-late', DOWN, 394, full)}
      {chip('Post-late', UP, 274, full)}{chip('Post', UP, 334, phases, true)}{chip('Post-early', UP, 394, full)}
      {chip('Init', CX, 454, phases)}
      <Run from={[WEST, 322]} to={[80, 322]} on={s.top > 0} dashed /><Head at={[76, 322]} dir="left" on={s.top > 0} />
      <Run from={[76, 346]} to={[WEST - 4, 346]} on={s.top > 1} dashed /><Head at={[WEST, 346]} dir="right" on={s.top > 1} />
      <Run from={[EAST, 322]} to={[440, 322]} on={s.bottom > 0} dashed /><Head at={[444, 322]} dir="right" on={s.bottom > 0} />
      <Run from={[444, 346]} to={[EAST + 4, 346]} on={s.bottom > 1} dashed /><Head at={[EAST, 346]} dir="left" on={s.bottom > 1} />
      <span className="xp-flow-note" style={show(s.top > 0, { left: 58, top: 284 })}>Collector</span>
      <span className="xp-flow-note" style={show(s.bottom > 0, { left: 462, top: 284 })}>Collector</span>
      <Part x={8} y={302} w={68} h={64} on={s.top > 0} className="is-cloud">Cloud</Part>
      <Part x={444} y={302} w={68} h={64} on={s.bottom > 0} className="is-cloud">Cloud</Part>
    </div>;
  };
  return <SceneFrame scene={scene} stage={stage} title="the agent processing flow" label="The Signal Sciences agent processing flow: requests and responses pass through the agent's pre and post phases, and collectors send data to the cloud">
    {stage.tall ? upright() : <div className={`xp-flow ${jump ? 'is-jump' : ''}`} aria-hidden="true">
      {words}

      <Run from={[CLIENT, 315]} to={[CLIENT, IN]} /><Run from={[CLIENT, IN]} to={[near, IN]} /><Head at={[LEFT, IN]} dir="right" on={agent} />
      <Run from={[far, IN]} to={[SERVER, IN]} /><Run from={[SERVER, IN]} to={[SERVER, 311]} /><Head at={[SERVER, 315]} dir="down" />
      <Run from={[SERVER, 383]} to={[SERVER, OUT]} on={back} /><Run from={[SERVER, OUT]} to={[far, OUT]} on={back} /><Head at={[RIGHT, OUT]} dir="left" on={agent} />
      <Run from={[near, OUT]} to={[CLIENT, OUT]} on={back} /><Run from={[CLIENT, OUT]} to={[CLIENT, 387]} on={back} /><Head at={[CLIENT, 383]} dir="up" on={back} />

      <Part x={CLIENT - 64} y={315} w={128} h={68}>Client</Part>
      <Part x={SERVER - 64} y={315} w={128} h={68}>Server</Part>
      <Part x={agent ? 200 : MID - 60} y={IN - 20} w={120} h={40} className="is-message">Request</Part>
      <Part x={agent ? 920 : MID - 60} y={OUT - 20} w={120} h={40} on={back} className="is-message">Response</Part>

      <Part x={LEFT} y={TOP} w={RIGHT - LEFT} h={BOTTOM - TOP} on={agent} className="is-agent" />
      <span className="xp-flow-name" style={show(agent, { top: 349 })}>Agent</span>
      {chip('Pre-early', 412, 122, IN, full)}{chip('Pre', 559, 122, IN, phases, true)}{chip('Pre-late', 706, 122, IN, full)}
      {chip('Post-late', 412, 122, OUT, full)}{chip('Post', 559, 122, OUT, phases, true)}{chip('Post-early', 706, 122, OUT, full)}
      {chip('Init', 706, 122, 349, phases)}

      {/* Incoming data goes up to the cloud and back; outgoing data goes down. */}
      <Run from={[MID - 24, TOP]} to={[MID - 24, 120]} on={s.top > 0} dashed /><Head at={[MID - 24, 116]} dir="up" on={s.top > 0} />
      <Run from={[MID + 24, 116]} to={[MID + 24, 185]} on={s.top > 1} dashed /><Head at={[MID + 24, TOP]} dir="down" on={s.top > 1} />
      <Run from={[MID + 24, BOTTOM]} to={[MID + 24, 578]} on={s.bottom > 0} dashed /><Head at={[MID + 24, 582]} dir="down" on={s.bottom > 0} />
      <Run from={[MID - 24, 582]} to={[MID - 24, 513]} on={s.bottom > 1} dashed /><Head at={[MID - 24, BOTTOM]} dir="up" on={s.bottom > 1} />
      <span className="xp-flow-note" style={show(s.top > 0, { top: 152 })}>Collector</span>
      <span className="xp-flow-note" style={show(s.bottom > 0, { top: 546 })}>Collector</span>
      <Part x={MID - 90} y={56} w={180} h={60} on={s.top > 0} className="is-cloud">Cloud</Part>
      <Part x={MID - 90} y={582} w={180} h={60} on={s.bottom > 0} className="is-cloud">Cloud</Part>
    </div>}
  </SceneFrame>;
}
