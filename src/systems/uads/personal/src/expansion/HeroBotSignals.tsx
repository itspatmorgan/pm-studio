import { Camera, HOME, SceneFrame, useScene, useStage } from '@unknown-arts/kit/case-study/scene';
import { DashboardPage, pageWidth } from './Dashboards';
import { WINDOW } from './window';
import './expansion.css';

// The hero: the bot dashboards in a narrower window, two cards across, close enough to read. The chart of bot signals draws, then the
// page scrolls to what each color is and how much of it there was.
const timings = [500, 3000, 4200];
const captions = ['Requests with bot signals, over a day', 'Requests with bot signals, over a day', 'How much of it was each kind of bot'];

/** Bot signals drawing in on the dashboard, then named and counted. */
export default function HeroBotSignals() {
  const scene = useScene(timings, captions);
  const stage = useStage({ ...WINDOW, wide: pageWidth(2) });
  const step = scene.step;
  return <SceneFrame scene={scene} stage={stage} title="the Bot Signals dashboard" label="Signal Sciences’ bot dashboard: how each bot signal changed since the last period, beside requests with bot signals over time, by bot type" focus={{ x: 350, y: 20, zoom: 1.7 }}>
    <Camera view={step >= 2 || scene.reduced ? { x: 0, y: 160, s: 1 } : HOME} width={stage.W} height={stage.box.height} reduced={scene.reduced} page={1450}>
      <DashboardPage columns={2} grow={step >= 1 || scene.reduced ? 1 : 0} later={0} reduced={scene.reduced} />
    </Camera>
  </SceneFrame>;
}
