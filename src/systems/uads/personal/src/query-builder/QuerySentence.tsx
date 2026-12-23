import type { ReactNode } from 'react';
import { SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './query-builder.css';

function Kw({ children }: { children: string }) { return <span className="q-code-keyword">{children}</span>; }
function Arrow({ children }: { children: string }) { return <span className="q-code-arrow">{children}</span>; }

// Every J1QL query has the same shape; each part maps to one of the builder moves that follow.
const parts: { code: ReactNode; label: string; indent?: boolean }[] = [
  { code: <><Kw>FIND</Kw> DataStore</>, label: 'What to find' },
  { code: <><Kw>WITH</Kw> tag.pltfm_env <Arrow>=</Arrow> “production”</>, label: 'Which ones' },
  { code: <><Kw>THAT</Kw> ALLOWS <Arrow>&lt;&lt;</Arrow> AccessPolicy</>, label: 'How it connects', indent: true },
];
const timings = [1600, 1500, 1500, 1500, 3400];
const captions = ['Every J1QL query has the same three parts', 'What to find: a type of asset', 'Which ones: a property and its value', 'How it connects: a relationship to another asset', 'Each part maps to one move in the builder'];

/** The shape of a J1QL query, as it's written: each line draws out to what it says in plain words. */
export default function QuerySentence() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1000, sheet: true });
  const named = scene.reduced ? parts.length : scene.step;
  return <SceneFrame scene={scene} stage={stage} title="the query's parts" label="A J1QL query in three lines, each named in plain words: what to find, which ones, and how it connects">
    <div className="cs-leads qs-sentence" style={{ height: stage.box.height }}>
      {parts.map((part, i) => <div key={part.label} className={`cs-lead ${i < named ? 'is-drawn' : ''}`}>
        <code className={part.indent ? 'is-indent' : ''}>{part.code}</code>
        <i aria-hidden="true" />
        <span>{part.label}</span>
      </div>)}
    </div>
  </SceneFrame>;
}
