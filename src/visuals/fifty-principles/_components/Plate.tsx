import { Frame, type FormatId } from '@module/visuals';
import { Caption } from '@/systems/paper/components/figure';
import { PrincipleDrawing, principles, type Drawing } from '@/systems/paper/components/principle-drawing';

const embedded = document.documentElement.dataset.previewSurface === 'embed';

/** One principle's drawing, by its number, over its name. It runs from before to after along the pointer. `draw` is another drawing being tried for it. */
export function Plate({ format, number, draw }: { format: FormatId; number: number; draw?: Drawing }) {
  return (
    <Frame format={format} className="bg-background text-foreground">
      <figure className="flex h-full flex-col px-11 py-8">
        <div className="grid min-h-0 flex-1 place-items-center border border-foreground/20">
          <PrincipleDrawing i={number - 1} draw={draw} at={embedded ? 0.85 : undefined} className="w-[700px]" />
        </div>
        <Caption>{principles[number - 1].title}</Caption>
      </figure>
    </Frame>
  );
}
