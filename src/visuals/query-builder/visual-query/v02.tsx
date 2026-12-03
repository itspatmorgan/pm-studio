/** @studio-id kj9ymktam1p58j9p */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/website/components/case-study';

// The query as J1QL code alone, in one card. Built from the card's own parts (ProjectCardStage, the builder's controls, the J1QL code) at the card's size.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', status: 'rejected', direction: 'Reads like documentation. The builder is the product; bring it back.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='qc' label='The query as J1QL code alone, in one card'>
      {children}
    </ProjectCardStage>
  );
}

function Code({ className = 'pc-fg qc-code', style, lit = false }: { className?: string; style?: CSSProperties; lit?: boolean }) {
  const part = lit ? 'qc-part is-on' : 'qc-part';
  return (
    <div className={className} style={style}>
      <code>
        <span>
          <span className='q-code-keyword'>FIND</span> <span className={part}>DataStore</span>
        </span>
        <span>
          <span className='q-code-keyword'>WITH</span> <span className={part}>tag.pltfm_env</span>{' '}
          <span className={part}>
            <span className='q-code-arrow'>=</span>
          </span>{' '}
          <span className={part}>“production”</span>
        </span>
      </code>
    </div>
  );
}

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <Code style={{ left: 65, top: 78 }} />
        </Card>
      </div>
    </Frame>
  );
}
