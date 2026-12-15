// The light on the street follows the sun over Lisbon.
import type { SunPreset } from '../_data/eras';

const RAD = Math.PI / 180;
const LATITUDE = 38.72 * RAD;
const LONGITUDE = -9.14;

/** How high the sun is over Lisbon, in degrees, to within about one. */
function sunHeight(time: number): number {
  const days = time / 86_400_000 + 2440587.5 - 2451545;
  const anomaly = (357.529 + 0.98560028 * days) * RAD;
  const along = (280.459 + 0.98564736 * days + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly)) * RAD;
  const tilt = 23.439 * RAD;
  const declination = Math.asin(Math.sin(tilt) * Math.sin(along));
  const ascension = Math.atan2(Math.cos(tilt) * Math.sin(along), Math.cos(along));
  const hour = (280.46062 + 360.98564737 * days + LONGITUDE) * RAD - ascension;
  return (
    Math.asin(Math.sin(LATITUDE) * Math.sin(declination) + Math.cos(LATITUDE) * Math.cos(declination) * Math.cos(hour)) / RAD
  );
}

export function lisbonLight(now: Date): SunPreset['id'] {
  const height = sunHeight(now.getTime());
  // The last blue goes from the sky about forty minutes after sunset.
  if (height < -8) return 'night';
  if (height < -1) return 'dusk';
  return height < 12 ? 'golden' : 'day';
}

const lisbonTime = (now: Date) =>
  now.toLocaleTimeString('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' });

export function lisbonNow(now: Date) {
  const time = now.getTime();
  const isRising = sunHeight(time + 60_000) > sunHeight(time);
  const doing = { day: 'The sun is high.', golden: isRising ? 'The sun is coming up.' : 'The sun is going down.', dusk: 'The street lamps are lit.', night: 'It’s dark, and the windows are lit.' };
  return { time: lisbonTime(now), note: `It’s ${lisbonTime(now)} in Lisbon. ${doing[lisbonLight(now)]}` };
}
