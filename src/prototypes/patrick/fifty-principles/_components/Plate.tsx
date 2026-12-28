import { Frame, type FormatId } from '@module/visuals';
import { Caption } from '@/systems/uads/components/figure';
import { PrincipleDrawing, principles, type Drawing } from '@/systems/uads/components/principle-drawing';

const embedded = document.documentElement.dataset.previewSurface === 'embed';

/** One principle's drawing, by its number, over its name. It runs from before to after along the pointer. `draw` is another drawing being tried for it, and `rest` the moment its card holds. */
export function Plate({ format, number, draw, rest = 0.85 }: { format: FormatId; number: number; draw?: Drawing; rest?: number }) {
  return (
    <Frame format={format} className="bg-background text-foreground">
      <figure className="flex h-full flex-col px-11 py-8">
        <div className="grid min-h-0 flex-1 place-items-center border border-foreground/20">
          <PrincipleDrawing i={number - 1} draw={draw} at={embedded ? rest : undefined} className="w-[700px]" />
        </div>
        <Caption>{principles[number - 1].title}</Caption>
      </figure>
    </Frame>
  );
}
