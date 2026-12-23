/** @studio-id k8kaz6mjcwxzj4s5 */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/uads/components/sublime/published';
import { ART, StatusPill } from '@/systems/uads/components/sublime/published';

// The rule auto-accepted over the bottom edge, as wide as the card. Built from the card's own parts (ProjectCardStage, ADÉ's hub card, the rule's status) at the card's size.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', direction: 'Inset it from the sides so ADÉ’s card reads behind it, and let it play: In Progress while ADÉ works, then Auto-Accepted.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='sb sb-pc' label='The rule auto-accepted over the bottom edge, as wide as the card'>
      {children}
    </ProjectCardStage>
  );
}

function Agent({ style }: { style?: CSSProperties }) {
  return (
    <div className='pc-bg sb-pc-agent is-up' style={style}>
      <img src={ART.ade} alt='' draggable={false} className='sb-art sb-pc-art' />
      <p className='sb-pc-name'>ADÉ</p>
      <p className='sb-agent-caption'>Autonomous Detection Engineer</p>
    </div>
  );
}

function Rule({ proof, state, style }: { proof: ReactNode; state: ReactNode; style?: CSSProperties }) {
  return (
    <div className='pc-fg sb-pc-status' style={style}>
      <p className='pc-title'>Detection rule</p>
      <span className='sb-pc-swap sb-pc-proof'>
        <span className='is-on'>{proof}</span>
      </span>
      <span className='sb-pc-swap sb-pc-state'>
        <span className='is-on'>{state}</span>
      </span>
    </div>
  );
}

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <Agent />
          <Rule
            style={{ left: 14, right: 14, top: 150 }} proof={<><b>99% match</b> · 14-day hunt</>} state={<StatusPill status='auto' />} />
        </Card>
      </div>
    </Frame>
  );
}
