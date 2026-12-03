/** @studio-id pjky1wa3rdg8qt2t */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/website/components/case-study';
import { EntityPill, SourceIcon } from '@/systems/website/components/query-builder';

// The code lifted above the builder, set against the panel's left edge. Built from the card's own parts (ProjectCardStage, the builder's controls, the J1QL code) at the card's size.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'Right layering. Line the code up with the controls under it, and show which control each part became.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='qc' label='The code lifted above the builder, set against the panel’s left edge'>
      {children}
    </ProjectCardStage>
  );
}

function Builder({ style, lit = false }: { style?: CSSProperties; lit?: boolean }) {
  const on = lit ? ' is-on' : '';
  return (
    <div className='pc-bg qc-builder' style={style}>
      <span className='q-keyword'>FIND</span>
      <div className='qc-tree'>
        <span className={`qc-control${on}`}>
          <EntityPill name='DataStore' removable={false} />
        </span>
        <span className='q-keyword'>WITH</span>
        <span className='qc-fields'>
          <span className={`q-field qc-control${on}`}>
            <span>pltfm_env</span>
            <SourceIcon name='ArrowDropDown' size={18} />
          </span>
          <span className={`q-field qc-control${on}`}>
            <span>=</span>
            <SourceIcon name='ArrowDropDown' size={18} />
          </span>
          <span className={`q-field qc-control${on}`}>
            <span>“production”</span>
          </span>
        </span>
      </div>
    </div>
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
          <Builder />
        <Code style={{ left: 16 }} />
        </Card>
      </div>
    </Frame>
  );
}
