import type { Screen } from './screen.ts';
import { frameSource } from './load';

// A studio page laid out at the screen's width and scaled to `width`, cropped at `height`. Inert unless `interactive`.
export function ScreenFrame({
  screen,
  width,
  height,
  interactive = false,
  title,
}: {
  screen: Screen;
  width: number;
  height: number;
  interactive?: boolean;
  title: string;
}) {
  const src = frameSource(screen.address);
  if (!src)
    return (
      <div style={{ width, height }} className='flex items-center justify-center bg-muted/40 p-4'>
        <p className='truncate font-mono text-xs text-muted-foreground'>{screen.address}</p>
      </div>
    );
  const scale = width / screen.width;
  return (
    <div
      aria-hidden={!interactive || undefined}
      inert={!interactive || undefined}
      className='relative overflow-hidden bg-background'
      style={{ width, height }}
    >
      <iframe
        title={title}
        src={src}
        loading='lazy'
        className='absolute left-0 top-0 origin-top-left border-0'
        style={{ width: screen.width, height: height / scale, transform: `scale(${scale})` }}
      />
      {/* A white page on a white canvas needs an edge of its own. */}
      {!interactive && <div className='pointer-events-none absolute inset-0 ring-1 ring-inset ring-foreground/10' />}
    </div>
  );
}
