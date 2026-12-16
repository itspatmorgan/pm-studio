import { useEffect, useState } from 'react';
import { type Level, levelStyle } from '../_lib/level';
import { ROOF_BAND, skyMask } from '../_lib/roofline';
import { loadImage } from '../_lib/tiledHouse';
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
    loadImage(photoUrl).then(
      photo => live && setMask(skyMask(photo).toDataURL()),
      () => {},
    );
    return () => {
      live = false;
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
