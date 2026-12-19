/** @studio-id jgdk5q9kx1p5dy6s */
import { defineVisual, Frame } from '@module/visuals';
import { Mark } from '@/systems/paper/components/mark';

// Line work: a hairline tile with square corners and no fill, at the sizes it’s used.
export const visual = defineVisual({ format: 'board-card', type: 'identity', status: 'selected' });

export default function Version() {
  return (
    <Frame format={visual.format} className="bg-background text-foreground">
      <div className="flex h-full items-center justify-center gap-12">
        <Mark className="size-[200px]" />
        <Mark className="size-24" />
        <Mark className="size-9" />
      </div>
    </Frame>
  );
}
