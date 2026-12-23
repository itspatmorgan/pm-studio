/** @studio-id nt0nn22s62x9nea2 */
import { defineVisual } from '@module/visuals';
import { PrincipleSheet, principles } from '@/systems/uads/components/principle-drawing';
import { caption } from '@/systems/uads/components/type';
import { Sheet } from '../../_components/Sheet';

// As the home page has it: eight in boxes, each with its name as a caption.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected', published: { at: 'itspatmorgan.com' } });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="grid grid-cols-4 gap-x-3 gap-y-8">
        {[10, 5, 31, 32, 41, 7, 49, 1].map(i => (
          <div key={i}>
            <div className="grid aspect-square place-items-center border border-foreground/20 p-3 text-(--pen)"><PrincipleSheet i={i} t={0.85} className="w-full" /></div>
            <p className={`${caption} mt-3 h-10 leading-[1.3]!`}>{principles[i].title}</p>
          </div>
        ))}
      </div>
    </Sheet>
  );
}
