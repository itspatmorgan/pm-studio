import { ArrowUp02Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Panel } from '@unknown-arts/kit/case-study/ProjectCardStage';
import { HOME, Pointer, Typing, useCursor, useScene, useTargets } from '@unknown-arts/kit/case-study/scene';
import { StudioWindow } from '../design-studio/explore/StudioWindow';
import { icon } from '../studio-case/StudioUI';
import { Plate, usePlate } from './Plate';

// Sharing is one link. You ask your agent to publish, it hands back an address, and the address opens the Studio in anyone's browser.
const ASK = 'Publish the Studio to our site';
const LINK = 'design.yourteam.com';
const beats = [
  { ms: 2200, says: 'Ask your agent to publish' },
  { ms: 1500, says: 'It hands back one link' },
  { ms: 1100, says: 'It hands back one link' },
  { ms: 700, says: 'It hands back one link' },
  { ms: 4400, says: 'Your team opens it in any browser' },
];
const timings = beats.map(b => b.ms), captions = beats.map(b => b.says);

export default function OneLink() {
  const scene = useScene(timings, captions);
  const plate = usePlate();
  const step = scene.reduced ? 4 : scene.step;
  const open = step === 4;
  const t = useTargets(step);
  const at = useCursor(step === 2 || step === 3 ? t.at('link') : null, HOME);

  return <Plate scene={scene} plate={plate} title="sharing"
    label={`You ask your agent to publish the Studio. It replies with one link, ${LINK}, and the link opens the Studio in a browser, with the Echo app’s feedback inbox in it`}>
    <div ref={t.ref} className={`sg-link ${open ? 'is-open' : step === 0 ? 'is-asking' : ''}`}>
      <Panel at="sg-browser" className="sg-browser-in">
        <header><i /><i /><i /><span>{LINK}</span></header>
        <div><StudioWindow shown="inbox" min={.2} instant side={false} height={620} /></div>
      </Panel>
      <Panel front at="sg-chat" className="sg-chat-in">
        <p className="is-ask">{step === 0 ? <><Typing text={ASK} run every={46} /><em /></> : ASK}</p>
        <div className={step >= 1 ? 'is-on' : ''}>
          <p>{icon(Tick02Icon, 16)}Published. Share this link with your team:</p>
          <b data-target="link" data-aim="16">{LINK}</b>
        </div>
        <span className={step === 0 ? 'is-ready' : ''}>{icon(ArrowUp02Icon, 16)}</span>
      </Panel>
      <Pointer at={at} visible={step === 2 || step === 3} pressing={step === 3} reduced={scene.reduced} />
    </div>
  </Plate>;
}
