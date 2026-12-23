/** @studio-id b95ywtp7ag81pb0z */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/uads/components/sublime/published';
import { ART, Icon } from '@/systems/uads/components/sublime/published';

// ADÉ with the rule it's writing in front, still In Progress. Built from the card's own parts (ProjectCardStage, ADÉ's hub card, the rule's status) at the card's size.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', direction: 'Reads as unfinished. Show the rule landing.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='sb sb-pc' label='ADÉ with the rule it’s writing in front, still In Progress'>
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
          <Rule proof='ADÉ is working' state={<span className='sb-pill is-outline sb-pc-running'><span className='sb-spin'>{Icon.progress}</span>In Progress</span>} />
        </Card>
      </div>
    </Frame>
  );
}
