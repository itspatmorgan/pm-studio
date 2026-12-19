/** @studio-id sn3xcpvpe4sacbh2 */
import { defineVisual } from '@module/visuals';
import { Cast } from '@/systems/paper/components/hatch';
import { patrick, Portrait } from '@/systems/paper/components/portrait';
import { Sheet } from '../_components/Sheet';

// As the home page has it: a diagonal hatch on sand, casting a hatched shadow.
export const visual = defineVisual({ format: 'figure', type: 'page-figure', status: 'selected' });

export default function Version() {
  return (
    <Sheet format={visual.format}>
      <div className="relative mx-auto size-[500px]">
        <Cast hatch="diagonal" />
        <div className="relative size-full border border-(--pen) bg-(--stock) text-(--on-stock) dark:bg-background dark:text-(--pen)"><Portrait src={patrick} alt="Patrick Morgan" className="size-full" /></div>
      </div>
    </Sheet>
  );
}
