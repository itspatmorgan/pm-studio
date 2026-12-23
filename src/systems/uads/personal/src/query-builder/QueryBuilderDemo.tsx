import type { ReactNode } from 'react';
import { NativeBuilder } from './NativeUI';
import { HOME, Pointer, SceneFrame, useCursor, useScene, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import { ADDRESS } from './window';
import './query-builder.css';

function Kw({ children }: { children: string }) { return <span className="q-code-keyword">{children}</span>; }
function Arrow({ children }: { children: string }) { return <span className="q-code-arrow">{children}</span>; }
function Clause({ part, indent = false, children }: { part: string; indent?: boolean; children: ReactNode }) {
  return <span className={`q-code-clause ${indent ? 'q-code-indent' : ''}`} data-query-part={part}>{children}</span>;
}

const views = ['Code', 'Visual'] as const;
const steps = [
  { view: 0, ms: 2400 }, { view: 0, to: 'Visual', ms: 1100 }, { view: 0, to: 'Visual', press: true, ms: 700 },
  { view: 1, to: 'Visual', ms: 3600 }, { view: 1, to: 'Code', ms: 1000 }, { view: 1, to: 'Code', press: true, ms: 700 },
];
const captions = steps.map(s => s.view ? 'The same query as builder controls' : 'The query written in J1QL');
const timings = steps.map(s => s.ms);

/** One query, one view at a time: the builder's own switch turns the code into controls, clause by clause. */
export default function QueryBuilderDemo() {
  const scene = useScene(timings, captions);
  const stage = useStage({ wide: 1000, address: ADDRESS });
  // Read without motion, the scene rests on the builder.
  const { view, to, press } = scene.reduced ? steps[3] : steps[scene.step];
  const t = useTargets(scene.step);
  const at = useCursor(to ? t.at(to) : null, HOME);
  return <SceneFrame scene={scene} stage={stage} title="the query translation" label="JupiterOne’s query builder: one query as J1QL, then, with a switch, as visual controls" focus={{ x: 103, y: 45, zoom: 1.2 }}>
    <div ref={t.ref} style={{ height: stage.box.height }}>
      <div className="qs-page qs-switch" data-view={views[view]} inert>
        <div className="qs-views">{views.map((label, i) => <span key={label} data-target={label} data-aim="9" className={view === i ? 'is-on' : ''}>{label}</span>)}</div>
        <div className="qs-both">
          <div className="q-toggle-view qs-code" data-active={view === 0} aria-hidden={view !== 0}><code>
            <Clause part="0"><Kw>FIND</Kw> DataStore</Clause>
            <Clause part="1"><Kw>WITH</Kw> tag.pltfm_env <Arrow>=</Arrow> “production”</Clause>
            <Clause part="2" indent><Kw>THAT</Kw> ALLOWS <Arrow>&lt;&lt;</Arrow> AccessPolicy</Clause>
            <Clause part="optional" indent>(<Kw>THAT</Kw> ASSIGNED <Arrow>&gt;&gt;</Arrow> AccessRole)?</Clause>
          </code></div>
          <div className="q-toggle-view qs-builder" data-active={view === 1} aria-hidden={view !== 1}><NativeBuilder queryStep={3} filterPhase={12} relation /></div>
        </div>
      </div>
    </div>
    <Pointer at={at} visible pressing={!!press} reduced={scene.reduced} />
  </SceneFrame>;
}
