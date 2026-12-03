/** @studio-id 996qzxjargqh1abh */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/website/components/case-study';
import { SourceIcon } from '@/systems/website/components/query-builder';

// Layered, but inverted: the code as the panel behind, the builder's controls in front. Built from the card's own parts (ProjectCardStage, the builder's controls, the J1QL code) at the card's size.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Backwards: the code is the one thing to read. Put it in front, small, with the builder behind.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='qc' label='Layered, but inverted: the code as the panel behind, the builder’s controls in front'>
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

function Fields() {
  return (
    <div className='pc-fg' style={{ left: 44, top: 112 }}>
      <span className='qc-fields'>
        <span className='q-field qc-control'>
          <span>pltfm_env</span>
          <SourceIcon name='ArrowDropDown' size={18} />
        </span>
        <span className='q-field qc-control'>
          <span>=</span>
          <SourceIcon name='ArrowDropDown' size={18} />
        </span>
        <span className='q-field qc-control'>
          <span>“production”</span>
        </span>
      </span>
    </div>
  );
}

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <Code className='pc-bg qc-code' style={{ left: 28, top: 20, padding: '14px 18px' }} />
        <Fields />
        </Card>
      </div>
    </Frame>
  );
}
