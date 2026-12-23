/** @studio-id srkzpb58t6vxe0yk */
import { defineVisual } from '@module/visuals';
import { PrincipleSheet, principles } from '@/systems/uads/components/principle-drawing';
import { Sheet } from '../../_components/Sheet';

// All fifty on one sheet, as a set to look over.
export const visual = defineVisual({ format: 'figure-wide', type: 'page-figure', published: { at: 'itspatmorgan.com/principles' } });

export default function Version() {
  return (
    <Sheet format={visual.format} caption="50 principles for makers">
      <div className="grid grid-cols-10 gap-2.5">
        {principles.map((p, i) => <PrincipleSheet key={p.title} i={i} t={0.85} className="w-full border border-foreground/20 p-2 text-(--pen)" />)}
      </div>
    </Sheet>
  );
}
