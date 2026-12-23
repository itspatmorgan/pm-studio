import { CountUp, SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import './query-builder.css';

// The days a new customer took to ask their own question, each one counted: 21 drawn, then the one that was left.
const DAYS = 21;
const timings = [600, 2600, 3800];
const captions = ['Before the builder, a first custom query took 21 days', 'Before the builder, a first custom query took 21 days', 'After it, one day'];

/** Average days from data integration to a first custom query, before the builder and after. */
export default function DaysToQuery() {
  const scene = useScene(timings, captions, { loop: false });
  const stage = useStage({ wide: 1000, sheet: true });
  const step = scene.reduced ? 2 : scene.step;
  const rows = [{ name: 'Before', kept: DAYS, unit: 'days', on: step >= 1 }, { name: 'After', kept: 1, unit: 'day', on: step >= 2 }];
  return <SceneFrame scene={scene} stage={stage} title="the days to a first query" label="Average days from data integration to a first custom query: 21 before the builder, 1 after">
    <div className="qs-days" style={{ height: stage.box.height }} aria-hidden="true">
      {rows.map(row => <div key={row.name} className={`qs-days-row ${row.on ? 'is-on' : ''} ${row.kept === 1 ? 'is-after' : ''}`}>
        <p><span>{row.name}</span><b><CountUp to={row.kept} run={row.on} duration={row.kept === 1 ? .3 : 1.9} reduced={scene.reduced} /> {row.unit}</b></p>
        <ol>{Array.from({ length: DAYS }, (_, day) => <li key={day} className={day < row.kept ? 'is-kept' : ''} style={{ transitionDelay: row.on && row.kept > 1 ? `${day * 85}ms` : '0ms' }} />)}</ol>
      </div>)}
    </div>
  </SceneFrame>;
}
