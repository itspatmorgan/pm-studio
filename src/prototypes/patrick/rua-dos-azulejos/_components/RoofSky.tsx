import { useEffect, useState } from 'react';
import { type Level, levelStyle } from '../_lib/level';
import { photoAside, ROOF_BAND, skyMask } from '../_lib/roofline';
import styles from './StreetApp.module.css';

/**
 * The street's sky over one house, cut along its roof tiles. It isn't part of the house's photo, so it keeps its own
 * color whatever light falls on the house.
 */
export function RoofSky({ photoUrl, level, className }: { photoUrl: string | null; level: Level; className: string }) {
  const [mask, setMask] = useState<string | null>(null);
  useEffect(() => {
    if (!photoUrl) return undefined;
    let live = true;
    let made: string | null = null;
    void (async () => {
      const photo = await photoAside(photoUrl);
      const canvas = skyMask(photo);
      photo.close();
      // Encoded off the main thread too, where toDataURL would hold it.
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve));
      if (!blob || !live) return;
      made = URL.createObjectURL(blob);
      setMask(made);
    })().catch(() => {});
    return () => {
      live = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [photoUrl]);

  return (
    <div className={styles.roofSky} aria-hidden="true">
      <div style={levelStyle(level)}>
        {mask && (
          <div className={className} style={{ height: `${ROOF_BAND * 100}%`, maskImage: `url(${mask})` }} />
        )}
      </div>
    </div>
  );
}
