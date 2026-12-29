// Whether it's raining in Lisbon now, from Open-Meteo (free, no key). The street rains when Lisbon does, until someone
// chooses otherwise. Asked again every fifteen minutes, and kept for the session so each visit asks once.
import { useEffect, useState } from 'react';

const URL_NOW = 'https://api.open-meteo.com/v1/forecast?latitude=38.7167&longitude=-9.1333&current=weather_code,precipitation';
const KEY = 'rua-dos-azulejos:lisbon-rain';
const EVERY = 15 * 60_000;

/** WMO weather codes: drizzle, rain, freezing rain, showers and thunderstorms. */
function isRainCode(code: number) {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
}

async function askLisbon(): Promise<boolean | null> {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { at: number; rain: boolean } | null;
    if (kept && Date.now() - kept.at < EVERY) return kept.rain;
  } catch {
    // A private window may have no storage: ask every time.
  }
  try {
    const response = await fetch(URL_NOW);
    if (!response.ok) return null;
    const { current } = (await response.json()) as { current?: { weather_code?: number; precipitation?: number } };
    if (!current) return null;
    const rain = isRainCode(current.weather_code ?? 0) || (current.precipitation ?? 0) >= 0.2;
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rain }));
    } catch {}
    return rain;
  } catch {
    return null;
  }
}

/**
 * Lisbon's rain now, and whether that's known yet. Dry until it's known, and dry if it can't be. `asks` false keeps it
 * dry and asks no one, which is known from the start.
 */
export function useLisbonRain(asks: boolean): { rain: boolean; known: boolean } {
  const [rain, setRain] = useState(false);
  const [known, setKnown] = useState(!asks);
  useEffect(() => {
    if (!asks) return undefined;
    let live = true;
    const ask = () =>
      void askLisbon().then(answer => {
        if (!live) return;
        if (answer !== null) setRain(answer);
        setKnown(true);
      });
    ask();
    const id = window.setInterval(ask, EVERY);
    return () => {
      live = false;
      window.clearInterval(id);
    };
  }, [asks]);
  return { rain, known };
}
