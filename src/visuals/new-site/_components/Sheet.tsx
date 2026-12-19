import type { ReactNode } from 'react';
import { Frame, type FormatId } from '@module/visuals';
import { Caption } from '@/systems/paper/components/figure';

/** A figure as the page has it: on the page's own paper, with its caption under it. */
export function Sheet({ format, caption, children }: { format: FormatId; caption?: ReactNode; children: ReactNode }) {
  return (
    <Frame format={format} className="bg-background text-foreground">
      <figure className="flex h-full flex-col justify-center px-11 py-8">
        {children}
        {caption && <Caption>{caption}</Caption>}
      </figure>
    </Frame>
  );
}
