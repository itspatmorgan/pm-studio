import { useRef, type CSSProperties } from 'react';
import { Panel } from '@unknown-arts/kit/case-study/ProjectCardStage';
import { useScene } from '@unknown-arts/kit/case-study/scene';
import { Inbox } from '../design-studio/StudioShapes';
import { WebsiteHome } from '../design-studio/StudioSystems';
import { themeStyle } from '../design-studio/explore/StudioWindow';
import { useDark } from '@unknown-arts/kit/hooks';
import { Plate, Screen, usePlate } from './Plate';

// The two systems that ship with Design Studio, Product and Marketing, and what each one builds. In front, the systems, and the parts of the
// one that's picked: the same cobalt, then its own type and button. Behind, a screen built with it: Echo's inbox, then its website.
const systems = [
  { name: 'Product', theme: 'echo', button: 'New feedback', says: 'Product: compact type and parts, for the app' },
  { name: 'Marketing', theme: 'echo-marketing', button: 'Start free', says: 'Marketing: display type and big buttons, for the website' },
] as const;
const timings = [3600, 4200];

export default function Systems() {
  const scene = useScene(timings, systems.map(s => s.says));
  const plate = usePlate();
  const root = useRef<HTMLDivElement>(null);
  const dark = useDark(root);
  const at = scene.step;
  const size = plate.tall ? { width: 902, height: 616, scale: .3903 } : { width: 820, height: 689, scale: .5805 };
  return <Plate scene={scene} plate={plate} title="the two systems"
    label="Two design systems, Product and Marketing, with the screen each one builds: the Echo app’s feedback inbox in compact type, then the Echo website’s home page in display type, both in the same cobalt">
    <Panel at="sg-built" className="sg-layers">
      <div ref={root}>
        {systems.map((s, i) => <div key={s.name} className={i === at ? 'is-on' : ''}><Screen {...size} theme={s.theme} within={root}>{i ? <WebsiteHome /> : <Inbox />}</Screen></div>)}
      </div>
    </Panel>
    <Panel front at="sg-systems" className="sg-systems-in">
      <h4>Systems</h4>
      <ul style={{ '--on': at } as CSSProperties}>
        <i />
        {systems.map((s, i) => <li key={s.name} className={i === at ? 'is-on' : ''}>{s.name}</li>)}
      </ul>
      <div className="sg-layers sg-parts">
        {systems.map((s, i) => <p key={s.name} className={`ss-os is-${s.name.toLowerCase()} ${i === at ? 'is-on' : ''}`} style={themeStyle(s.theme, dark)}><i /><b>Aa</b><span>{s.button}</span></p>)}
      </div>
    </Panel>
  </Plate>;
}
