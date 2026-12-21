import { useEffect, useState } from 'react';
import type { EmbedProps } from '#studio/data';
import { loadScreen, type LoadedScreen } from './load';
import { ScreenFrame } from './ScreenFrame';

// A screen on a canvas, in a document or on the Featured board: the page, scaled to the box and cropped at its height, and
// inert unless its host asks for it to be used (a Featured peek).
export default function ScreenEmbed({ proto, item, width, height, still, interactive }: EmbedProps) {
  const [loaded, setLoaded] = useState<LoadedScreen | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setLoaded(null);
    setError(false);
    loadScreen({ proto, item }).then(
      result => active && (setLoaded(result ?? null), setError(!result?.screen)),
      () => active && setError(true),
    );
    return () => {
      active = false;
    };
  }, [proto, item]);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return null;
  if (loaded?.screen) return (
      <ScreenFrame screen={loaded.screen} width={width} height={height} still={still} interactive={interactive} title={item.path} />
    );
  return (
    <div style={{ width, height }} className='overflow-hidden'>
      <p role={error ? 'alert' : 'status'} className='p-4 text-xs text-muted-foreground'>
        {error ? 'This screen could not load. Open it to check its address and width.' : 'Loading screen…'}
      </p>
    </div>
  );
}
