import { AnimatePresence, motion } from 'motion/react';
import { SourceIcon, NativeBuilder, EntityPill, AddConnection, menuMotion, type SourceGlyph } from './NativeUI';
import { HOME, Pointer, SceneFrame, useCursor, useScene, useStage, useTargets } from '@unknown-arts/kit/case-study/scene';
import { ADDRESS, BUILDER } from './window';
import './query-builder.css';

type Flow = 'select' | 'filter' | 'direction';
const flowTitles = { select: 'the entity picker', filter: 'the property filter', direction: 'the relationship direction' };

// Each step: the builder's state (`phase`), what the hand is on (`to`, a [data-target]), and whether it's pressing. The hand has a second
// to arrive before each press, and what it opened stays open until the press is seen.
type Step = { phase: number; to?: string; press?: boolean; ms: number; caption: string };
const move = (phase: number, to: string, caption: string, ms = 1100): Step => ({ phase, to, ms, caption });
const press = (phase: number, to: string, caption: string): Step => ({ phase, to, press: true, ms: 700, caption });
const say = {
  prompt: 'The query starts from a plain prompt', picker: 'Asset types sit in categories, with a preview of each', channel: 'Choosing Channel selects it and its four types',
  add: 'The data store’s own menu adds a property filter', property: 'The property menu lists what can be filtered', operator: 'Each operator says how it compares', value: 'A value finishes it: only production data stores',
  both: 'The arrow reads both ways', source: 'The arrow points toward the source', target: 'The arrow points toward the target',
};
const steps: Record<Flow, Step[]> = {
  select: [
    move(0, 'specific', say.prompt, 1700), press(1, 'specific', say.prompt),
    { phase: 2, to: 'specific', ms: 1800, caption: say.picker }, move(3, 'channel', say.picker), press(3, 'channel', say.channel),
    { phase: 4, to: 'channel', ms: 3200, caption: say.channel },
  ],
  filter: [
    move(1, 'filter', say.add, 1600), press(1, 'filter', say.add), move(4, 'add-filter', say.add), press(4, 'add-filter', say.add),
    move(5, 'property', say.property), press(5, 'property', say.property), move(7, 'pltfm_env', say.property, 1300), press(7, 'pltfm_env', say.property),
    move(8, 'operator', say.operator), press(8, 'operator', say.operator), move(10, 'equal', say.operator, 1300), press(10, 'equal', say.operator),
    move(11, 'value', say.value), press(11, 'value', say.value), { phase: 12, to: 'value', ms: 3400, caption: say.value },
  ],
  direction: [
    move(2, 'direction', say.both, 2200), press(2, 'direction', say.both),
    { phase: 3, to: 'direction', ms: 2000, caption: say.source }, press(3, 'direction', say.source),
    { phase: 4, to: 'direction', ms: 3000, caption: say.target },
  ],
};
const timings = Object.fromEntries(Object.entries(steps).map(([flow, list]) => [flow, list.map(s => s.ms)])) as Record<Flow, number[]>;
const captions = Object.fromEntries(Object.entries(steps).map(([flow, list]) => [flow, list.map(s => s.caption)])) as Record<Flow, string[]>;

const categories: { name: string; icon: SourceGlyph; color: string }[] = [
  { name: 'Applications & Services', icon: 'Dns', color: '#26a69a' }, { name: 'Compute', icon: 'Memory', color: '#0d47a1' },
  { name: 'Configuration', icon: 'Tune', color: '#ff8f00' }, { name: 'Data', icon: 'DataObject', color: '#9575cd' },
  { name: 'Development', icon: 'Code', color: '#8bc34a' }, { name: 'Devices', icon: 'Smartphone', color: '#039be5' },
  { name: 'My Organization', icon: 'Business', color: '#5e35b1' }, { name: 'Network', icon: 'SettingsEthernet', color: '#fbc02d' },
  { name: 'Policy & Documentation', icon: 'DescriptionOutlined', color: '#8d6e63' }, { name: 'Risks & Monitoring', icon: 'OutlinedFlag', color: '#c2185b' },
  { name: 'Secrets & Vaults', icon: 'VpnKey', color: '#2e7d32' }, { name: 'Users & Identities', icon: 'Fingerprint', color: '#c0ca33' },
  { name: 'Other', icon: 'HelpOutline', color: '#bdbdbd' },
];
const types = ['aws_sns_topic', 'google_pubsub_topic', 'microsoft_teams_channel', 'slack_channel'];
function Checkbox({ checked, mixed = false }: { checked: boolean; mixed?: boolean }) { return <SourceIcon name={mixed ? 'IndeterminateCheckBox' : checked ? 'CheckBox' : 'CheckBoxOutlineBlank'} size={18} className={checked || mixed ? 'q-checked' : 'q-unchecked'} />; }

function EntityPicker({ selected, hover, onSelect }: { selected: boolean; hover: boolean; onSelect: () => void }) {
  return <motion.div className="q-picker" {...menuMotion}>
    <div className="q-picker-search"><input aria-label="Search for entity classes or types" placeholder="Search for entity classes of types" readOnly tabIndex={-1} /><SourceIcon name="Search" size={22} /></div>
    <div className="q-model-columns">
      <div className="q-model-categories">{categories.map(c => <div className="q-model-category" key={c.name}><span className="q-category-glyph" style={{ background: c.color }}><SourceIcon name={c.icon} size={16} /></span><span>{c.name}</span></div>)}</div>
      <div className="q-model-tree">
        <div className="q-tree-row q-tree-root"><Checkbox checked={false} mixed={selected} /><span className="q-tree-square q-teal"><SourceIcon name="Dns" size={18} /></span><span>Applications &amp; Services</span></div>
        <div className="q-tree-row q-tree-class"><Checkbox checked={false} /><span className="q-tree-square q-teal"><SourceIcon name="CubeOutline" size={18} /></span><span>ApplicationEndpoint</span></div>
        <button type="button" data-target="channel" data-aim="190" className={`q-tree-row q-tree-class q-channel-choice ${hover ? 'q-tree-hovered' : ''}`} aria-label="Select Channel and its four types" aria-pressed={selected} onClick={onSelect}><Checkbox checked={selected} /><span className="q-tree-square q-teal"><SourceIcon name="Tag" size={18} /></span><span>Channel</span></button>
        {types.map(t => <div className="q-tree-row q-tree-type" key={t}><Checkbox checked={selected} /><span>{t}</span></div>)}
        <div className="q-tree-row q-tree-class"><Checkbox checked={false} /><span className="q-tree-square q-teal"><SourceIcon name="Functions" size={18} /></span><span>Function</span></div>
        <div className="q-tree-row q-tree-class"><Checkbox checked={false} /><span className="q-tree-square q-teal"><SourceIcon name="CropSquare" size={18} /></span><span>Group</span></div>
      </div>
      <div className="q-model-summary"><h4><span className="q-tree-square q-teal"><SourceIcon name="Tag" size={20} /></span>Channel</h4><p>A communication channel, such as a Slack channel or AWS SNS topic</p><hr /><strong>Types</strong><ul>{types.map(t => <li key={t}>{t}</li>)}</ul></div>
    </div>
  </motion.div>;
}

function SelectionScene({ phase, choose }: { phase: number; choose: (phase: number) => void }) {
  const selected = phase >= 4;
  const open = phase >= 2 && phase <= 5;
  return <div className="q-selection-scene"><span className="q-keyword">FIND</span><div className="q-selection-root"><div className={`q-selection-row ${phase === 1 || phase === 4 || phase === 5 || phase === 7 ? 'q-selection-hovered' : ''}`}>
    {selected ? <EntityPill name="Channel" onRemove={() => choose(0)} /> : <div className="q-selection-prompt"><span>Start by selecting</span><button type="button" data-target="specific" className={`q-specific-entities ${phase === 1 ? 'q-specific-hovered' : ''}`} onClick={() => choose(2)}>specific entities</button><span>or</span><span className="q-query-anything">query anything</span></div>}
    {selected && open && <button type="button" className="q-picker-dismiss" aria-label="Close entity picker with Channel selected" onClick={() => choose(6)} />}
    {selected && (phase === 5 || phase === 7) && <span className="q-selection-actions"><SourceIcon name="CallSplit" size={18} /><SourceIcon name="FilterList" size={18} /></span>}
  </div></div><AnimatePresence initial={false}>{open && <EntityPicker key="picker" selected={selected} hover={phase === 3} onSelect={() => choose(4)} />}</AnimatePresence>{!open && <AddConnection disabled={!selected} />}</div>;
}

/** One move in the builder, made by hand: picking what to find, filtering it, or turning a relationship around. */
export default function FigmaFlow({ sequence }: { sequence: Flow }) {
  const scene = useScene(timings[sequence], captions[sequence]);
  const stage = useStage({ wide: sequence === 'select' ? 1150 : BUILDER, address: ADDRESS });
  const { phase, to, press } = steps[sequence][scene.step];
  const t = useTargets(scene.step);
  const at = useCursor(to ? t.at(to) : null, HOME);
  const direction = phase === 3 ? 1 : phase >= 4 ? 2 : 0;
  const tooltip = ['Bidirectional', 'Toward source', 'Toward target'][direction];
  const none = () => {};
  return <SceneFrame scene={scene} stage={stage} title={flowTitles[sequence]} label={`JupiterOne’s query builder: ${flowTitles[sequence]}`}
    focus={sequence === 'select' ? { x: 60, y: 0, zoom: 1.5 } : { x: 90, y: 0, zoom: 1.35 }}>
    <div ref={t.ref} style={{ height: stage.box.height }}>
      <div className={`qs-page ${sequence === 'select' ? 'is-picker' : sequence === 'filter' ? 'has-menu' : ''}`} inert>
        {sequence === 'select' ? <SelectionScene phase={phase} choose={none} /> : <NativeBuilder filterPhase={sequence === 'filter' ? phase : 12} onFilterPhase={sequence === 'filter' ? none : undefined} hoverRoot={sequence === 'filter' && phase <= 4} filterMenu={sequence === 'filter' && phase === 4} menuHover={phase === 4} animated={sequence === 'filter' && !scene.reduced} relation={sequence === 'direction'} direction={direction} directionTooltip={sequence === 'direction' ? tooltip : undefined} relationHover={sequence === 'direction'} />}
      </div>
    </div>
    <Pointer at={at} visible pressing={!!press} reduced={scene.reduced} />
  </SceneFrame>;
}
