/** @studio-id rg0wej5qt0abax6e */
import type { CSSProperties, ReactNode } from 'react';
import { Frame, defineVisual } from '@module/visuals';
import { ProjectCardStage, useDemoLoop } from '@/systems/website/components/case-study';
import { EntityPill, SourceIcon } from '@/systems/website/components/query-builder';

// The visual builder alone, as one panel: a first pass at the Work card. Built from the card's own parts (ProjectCardStage, the builder's controls, the J1QL code) at the card's size.
export const visual = defineVisual({ format: 'board-card', family: 'project-card', direction: 'The controls alone look like any form. Show that they write a query language.' });

function Card({ children }: { children: ReactNode }) {
  const loop = useDemoLoop([1000], 0, false, true);
  return (
    <ProjectCardStage loop={loop} className='qc' label='The visual builder alone, as one panel: a first pass at the Work card'>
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

export default function View() {
  return (
    <Frame format={visual.format} className='texture-bg'>
      <div className='absolute inset-0'>
        <Card>
          <Builder style={{ top: 20 }} />
        </Card>
      </div>
    </Frame>
  );
}
