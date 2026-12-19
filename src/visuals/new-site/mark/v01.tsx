/** @studio-id pm2rtn2zd125hwst */
import { defineVisual, Frame } from '@module/visuals';
import { Mark } from '@/systems/paper/components/mark';

// Solid black, which was too heavy on paper beside everything that’s drawn in line.
export const visual = defineVisual({ format: 'board-card', type: 'identity', status: 'rejected' });

export default function Version() {
  return (
    <Frame format={visual.format} className="bg-background">
      <div className="flex h-full items-center justify-center gap-12">
        <Mark className="size-[200px] bg-foreground text-background" />
        <Mark className="size-24 bg-foreground text-background" />
        <Mark className="size-9 bg-foreground text-background" />
      </div>
    </Frame>
  );
}
