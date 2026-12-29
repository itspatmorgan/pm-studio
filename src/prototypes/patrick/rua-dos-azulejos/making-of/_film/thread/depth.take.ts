import type { Take } from '@module/film';
import { quiet } from '../../../early-versions/_film/evolution/quiet.ts';

// Post 5. Flat pictures with depth: the pull-back from the painted wall, then the far end in the rain.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  alone: true,
  at: '2026-12-29T16:20:00Z',
  preroll: 600,
  async play({ page, mark, hold, skip, pointer }) {
    await quiet(page);
    pointer(false);
    mark('sign');
    await hold(8500);
    mark('lookout');
    await page.evaluate(() => {
      const street = [...document.querySelectorAll('*')].find(e => e.scrollWidth > e.clientWidth + 3000)!;
      street.scrollLeft = street.scrollWidth;
    });
    await hold(3000);
    const light = page.locator('button[aria-label^="Light"]').first();
    for (let i = 0; i < 5 && !/Blue Hour/i.test((await light.getAttribute('aria-label')) ?? ''); i++) {
      await light.evaluate(b => (b as HTMLElement).click());
      await skip(200);
    }
    mark('dusk');
    await hold(1800);
    await page
      .locator('button[aria-label^="Weather"]')
      .first()
      .evaluate(b => (b as HTMLElement).click());
    mark('rain');
    await hold(4000);
  },
} satisfies Take;
