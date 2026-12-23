/** @studio-id q20jf2x775hjywz1 */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/uads/components/sublime/published';
import { ART } from '@/systems/uads/components/sublime/published';

// ADÉ's card from the Agents hub, alone. Built from the card's own parts (ProjectCardStage, ADÉ's hub card, the rule's status) at the card's size.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', status: 'rejected', direction: 'Now it’s a mascot. Show what it did.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='sb sb-pc' label='ADÉ’s card from the Agents hub, alone'>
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

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <Agent style={{ bottom: 16 }} />
        </Card>
      </div>
    </Frame>
  );
}
