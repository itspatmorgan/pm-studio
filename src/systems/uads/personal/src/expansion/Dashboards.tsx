import type { ReactNode } from 'react';
import { T, Tag, Bars, BotSignalsCard, CardHeader, Axis, ButtonGroup } from './ExpansionUI';
import { Camera, CountUp, HOME, SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import { barColors, botSignalBars, badBotBars, botScoreBars } from './figma-bars';
import { WINDOW } from './window';
import './expansion.css';

// Frame 400: six dashboard cards, three across on a page and two across in a narrower window. Card-relative positions from the source;
// cards are 308 units wide, and each row's are as tall as its tallest, where the source's differ by a little.
const GAP = 27.38, EDGE = 20, CARD = 308.05;
// Every bar chart on the dashboard shows the same number of thin source-width bars across the same plot width (the source's guide lines).
const chart = { count: 23, span: [58.19, 287.52] as [number, number] };

type Trend = { tag: string; value: string; dir?: 'up' | 'down'; tone?: string; muted?: boolean; y: number; rule: number };
/** What changed, counting up from the top row down in the time the charts beside it draw from left to right (`.xp-bar`: .7s each, the last
 *  .7s after the first). A value keeps its full width as it counts, so its arrow holds still. */
function TrendList({ items, grow, reduced }: { items: Trend[]; grow: number; reduced: boolean }) {
  return <div style={{ left: 20.54, top: 118.09, width: 266.98, height: 280 }}>
    {items.map((item, i) => { const n = parseFloat(item.value), delay = i / (items.length - 1) * .7; return <div key={item.tag}>
      <Tag x={0} y={item.y} size={8.55}>{item.tag}</Tag>
      <span className={`xp-trend ${item.dir === 'down' ? 'is-down' : ''}`} style={{ position: 'absolute', right: 0, top: item.y - 1.7, color: item.muted ? 'var(--x-ink-2)' : 'var(--x-ink)' }}>
        <i style={{ background: item.tone ?? 'transparent', opacity: grow, transition: grow && !reduced ? `opacity 300ms ease ${delay}s` : 'none' }} />
        <span style={{ minWidth: `${item.value.length}ch`, textAlign: 'right' }}>{n ? <CountUp to={n} run={!!grow} duration={.7} delay={delay} format={v => `${v.toFixed(2)}%`} reduced={reduced} /> : item.value}</span>
      </span>
      <i className="xp-hair" style={{ position: 'absolute', left: 0, top: item.rule, width: 266.98, height: .86 }} />
    </div>; })}
  </div>;
}

function Legend({ items }: { items: [string, string, number][] }) {
  return <>{items.map(([name, value, color], i) => <div key={name} style={{ left: 20.54, top: 241.31 + i * 27.85, width: 266.98, height: 21 }}>
    <i style={{ position: 'absolute', left: 0, top: 6.85, width: 6.85, height: 6.85, background: barColors[color] }} />
    <T x={13.69} y={0} size={11.97} lh={21} ls={-.13}>{name}</T>
    <T x={205.37} y={0} size={11.97} lh={21} mono style={{ width: 61.61, textAlign: 'right' }}>{value}</T>
  </div>)}</>;
}

const card = (h: number, children: ReactNode) => <div className="xp-dash" style={{ position: 'relative', minHeight: h }}>{children}</div>;
const red = 'var(--x-red)', green = 'var(--x-green)', gray = 'var(--x-ink-2)';
// Bot vs. Non-Bot lines, card-relative.
const lines: [string, string][] = [
  ['58.2,196.02 123.08,186.55 156.71,193.11 188.36,188.01 220.8,186.55 285.39,210.08', barColors[1]],
  ['58.2,219.44 92.98,202.81 124.56,215.07 157.74,218.09 189.72,207.41 222.5,221.63', barColors[2]],
  ['58.2,158.23 123.82,173.71 157.06,148.65 188.25,165.97 220.66,159.71 252.28,139.06 286.67,125.79', barColors[0]],
];

/** The page of ready-made dashboards. `grow` draws the first row's charts and `later` the ones a page scrolls to. */
export function DashboardPage({ columns, grow, later, reduced = false }: { columns: 2 | 3; grow: number; later: number; reduced?: boolean }) {
  return <div className="xp-page" style={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, ${CARD}px)`, gap: GAP, padding: EDGE, width: 'max-content' }}>
      {card(463.79, <>
      <CardHeader title="Bot Signal Trends" subtitle="Bot signal activity compared to previous period" wrap={266.98} />
      <TrendList grow={grow} reduced={reduced} items={[
        { tag: 'Anonymous Bot', value: '1.53%', dir: 'down', tone: red, y: 1.94, rule: 34.46 },
        { tag: 'Bad Bot', value: '0.00%', muted: true, y: 50.72, rule: 83.24 },
        { tag: 'Search Engine', value: '4.23%', dir: 'up', tone: green, y: 99.49, rule: 132.01 },
        { tag: 'Imposter', value: '-.--%', dir: 'up', tone: gray, muted: true, y: 148.27, rule: 180.79 },
        { tag: 'Scraper', value: '23.21%', dir: 'down', tone: red, y: 197.28, rule: 228.08 },
        { tag: 'Scanner', value: '100.00%', dir: 'down', tone: red, y: 243.72, rule: 276.23 },
      ]} />
      </>)}
      <BotSignalsCard bars={botSignalBars} grow={grow} {...chart} style={{ position: 'relative' }} />
      {card(445.82, <>
      <CardHeader title="Bad Bots" subtitle="Requests with bad bot signals" wrap={167} />
      <Axis labels={['16', '8', '0']} />
      <Bars bars={badBotBars} grow={grow} {...chart} />
      <Legend items={[['Bad Bot', '25.68k', 0]]} />
      <ButtonGroup />
      </>)}
      {card(395.34, <>
      <CardHeader title="Bot Score Trends" subtitle="Bot score activity compared to previous period" wrap={266.98} />
      <TrendList grow={reduced ? 1 : later} reduced={reduced} items={[
        { tag: 'Bot Score: Low', value: '0.58%', dir: 'down', tone: red, y: 1.94, rule: 34.46 },
        { tag: 'Bot Score: Medium', value: '0.58%', dir: 'up', tone: green, y: 49.01, rule: 79.81 },
        { tag: 'Bot Score: High', value: '0.58%', dir: 'up', tone: green, y: 94.36, rule: 125.17 },
      ]} />
      </>)}
      {card(395.34, <>
      <CardHeader title="Bot Score" subtitle="Requests by bot score" wrap={125} />
      <Axis labels={['160', '80', '0']} />
      <Bars bars={botScoreBars} grow={later} {...chart} />
      <Legend items={[['Bot Score: Low', '100.00', 0], ['Bot Score: Medium', '40.00', 1], ['Bot Score: High', '20.00', 2]]} />
      <ButtonGroup />
      </>)}
      {card(395.34, <>
      <CardHeader title="Bot vs. Non-Bot" subtitle="Automated request comparison" wrap={175} />
      <Axis labels={['179.5k', '89.7k', '0']} />
      <svg width={308} height={364} style={{ left: 0, top: 0, overflow: 'visible' }} aria-hidden="true">
        {lines.map(([points, color]) => <polyline key={points} points={points} fill="none" stroke={color} strokeWidth={1.71} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - later} style={{ transition: 'stroke-dashoffset 1200ms cubic-bezier(.22, 1, .36, 1)' }} />)}
      </svg>
      <Legend items={[['Not Bots', '105.60k', 0], ['All Bots', '25.68k', 1], ['Bad Bot', '45.60k', 2]]} />
      </>)}
  </div>;
}
/** The window's width for a page that many cards across. */
export const pageWidth = (columns: 2 | 3) => Math.round(EDGE * 2 + CARD * columns + GAP * (columns - 1));
/** The page's height three across: a row of cards, a gap, and the row below it. */
const PAGE_HEIGHT = Math.round(EDGE * 2 + 467.21 + GAP + 395.34);

const timings = [400, 3000, 1000, 3600];
const captions = ['Bot signals, by type and against the period before', 'Bot signals, by type and against the period before', 'Below them, bot scores and bot traffic against the rest', 'Below them, bot scores and bot traffic against the rest'];

/** Monitoring: the dashboards that showed whether the defense was working. */
export default function Dashboards() {
  const scene = useScene(timings, captions);
  const stage = useStage({ ...WINDOW, wide: pageWidth(3) });
  const step = scene.reduced ? 0 : scene.step;
  const view = step >= 2 ? { x: 0, y: PAGE_HEIGHT - stage.box.height, s: 1 } : HOME;
  return <SceneFrame scene={scene} stage={stage} title="the dashboards" label="Signal Sciences’ bot dashboards: bot signal trends, bot signals by type and bad bots, then, further down the page, bot score trends, bot score, and bot versus non-bot traffic">
    <Camera view={view} width={stage.W} height={stage.box.height} reduced={scene.reduced} page={PAGE_HEIGHT}>
      <DashboardPage columns={3} grow={scene.reduced || step >= 1 ? 1 : 0} later={step >= 2 ? 1 : 0} reduced={scene.reduced} />
    </Camera>
  </SceneFrame>;
}
