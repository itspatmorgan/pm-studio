import type { ComponentType } from 'react';
import { FormatContext } from '@/systems/website/components/case-study';
import { usePhone } from '@/systems/website/components/theme-hooks';
import { SQUARE, WIDE } from './chrome';

// Each scene fills the frame edge to edge, whatever stage it was drawn on, without its own captions and controls. The
// scenes' stylesheet is the site's and sits outside Tailwind's layers, so these have to insist.
const FILL = [
  '[&_.cs-scene]:m-0! [&_.cs-scene]:size-full! [&_.cs-scene]:max-w-none!',
  '[&_.cs-stage]:m-0! [&_.cs-stage]:size-full! [&_.cs-stage]:max-w-none! [&_.cs-stage]:rounded-none!',
  '[&_.cs-stage:not(.cs-frame)]:flex [&_.cs-stage:not(.cs-frame)]:items-center [&_.cs-stage:not(.cs-frame)]:justify-center [&_.cs-stage:not(.cs-frame)]:p-[5%]!',
  '[&_.cs-demo]:w-full [&_.cs-tour]:hidden!',
].join(' ');

/** One scene of the real product, filling whatever holds it. */
export function Scene({ show: Show, product }: { show: ComponentType; product: string }) {
  const phone = usePhone();
  return (
    <div inert className={`cs-page ${product} size-full ${FILL}`} style={{ padding: 0, maxWidth: 'none', margin: 0 }}>
      <FormatContext.Provider value={phone ? SQUARE : WIDE}>
        <Show />
      </FormatContext.Provider>
    </div>
  );
}
