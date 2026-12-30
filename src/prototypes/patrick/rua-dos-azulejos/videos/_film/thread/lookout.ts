import type { Page, Take } from '@module/film';
import { bare, DAY, press, STREET, walk } from './street.ts';

/** How fast the view drifts, in pixels a second. */
const PACE = 10;

/** Drifts on at one steady pace. */
const drift = (page: Page, seconds: number) =>
  page.evaluate(
    ([pace, seconds]) => {
      const street = [...document.querySelectorAll<HTMLElement>('*')].find(e => e.scrollWidth > e.clientWidth + 3000)!;
      const from = street.scrollLeft;
      const began = performance.now();
      const step = () => {
        const gone = Math.min(seconds!, (performance.now() - began) / 1000);
        street.scrollLeft = from + gone * pace!;
        if (gone < seconds!) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    [PACE, seconds],
  );

/**
 * Post 5. The end of the street in one light, drifting so what's near slides past what's far. The app fades from light to light, but not
 * while the street moves. So each light is a take of the same drift, begun where the film has got to when it comes in, and the edit
 * fades between them: they line up exactly.
 */
export const lookout = ({ light, rain = false, from, seconds }: { /** Presses of the light's button. */ light: number; rain?: boolean; /** The second of the film it comes in at. */ from: number; seconds: number }) =>
  ({
    address: STREET,
    viewport: { width: 1280, height: 720 },
    density: 2,
    alone: true,
    at: DAY,
    preroll: 12000,
    async play({ page, mark, hold, skip, pointer }) {
      pointer(false);
      await bare(page);
      await walk(page, 'end');
      await skip(500);
      await walk(page, -170 + from * PACE);
      await skip(1500);
      for (let i = 0; i < light; i++) {
        await press(page, 'Light');
        await skip(1500);
      }
      if (rain) await press(page, 'Weather');
      await skip(rain ? 6000 : 2500);
      mark('light');
      await drift(page, seconds + 1);
      await hold(seconds * 1000 + 300);
    },
  }) satisfies Take;
