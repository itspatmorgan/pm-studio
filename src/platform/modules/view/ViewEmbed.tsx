// Preview laid out at a screen width (the surface's, or the prototype's default screen), scaled to fit
// the embedding surface's width and cropped at its height. Inert, unless its host makes it interactive.
import type { EmbedProps } from '@/platform/app/data/fileTypeModule';
import PreviewHost from './preview/PreviewHost';
import { prototypeScopeOf } from './preview/protocol';
import { loadPreview } from './preview/target';

export default function ViewEmbed({
  proto,
  item,
  width,
  height,
  viewport,
  still,
  interactive = false,
  search,
}: EmbedProps) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  const screen = viewport ?? proto.screens[0].width;
  const scale = width / screen;
  const preview = loadPreview({ proto, item });
  // The view opens at its own address plus the host's query, as a shared link with settings would open it.
  const href = search ? preview.href + (search.startsWith('?') ? search : `?${search}`) : preview.href;
  return (
    <div
      aria-hidden={!interactive || undefined}
      inert={!interactive || undefined}
      className='relative overflow-hidden bg-background'
      style={{ width, height }}
    >
      <div
        className='absolute left-0 top-0 flex origin-top-left'
        style={{ width: screen, height: height / scale, transform: 'scale(' + scale + ')' }}
      >
        <PreviewHost
          key={prototypeScopeOf(preview.target)}
          {...preview}
          href={href}
          surface='embed'
          still={still}
          interactive={interactive}
          width={screen}
          height={height / scale}
        />
      </div>
    </div>
  );
}
