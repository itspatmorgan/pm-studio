/** @studio-id txcgzk5n4kcghqpv */
import type { ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/uads/components/sublime/published';
import { RuleCode, ruleName } from '@/systems/uads/components/sublime/published';

// The rule ADÉ wrote, as its name and code in one panel: a first pass at the Work card. Built from the card's own parts (ProjectCardStage, ADÉ's hub card, the rule's status) at the card's size.
export const visual = defineVisual({ format: 'board-card', type: 'project-card', direction: 'Shows the output, not the agent. Who wrote this?' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='sb sb-pc' label='The rule ADÉ wrote, as its name and code in one panel: a first pass at the Work card'>
      {children}
    </ProjectCardStage>
  );
}

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <div className='pc-bg' style={{ top: 16, padding: '16px 18px' }}>
            <p className='pc-title' style={{ marginBottom: 10 }}>{ruleName}</p>
            <RuleCode lines={7} />
          </div>
        </Card>
      </div>
    </Frame>
  );
}
