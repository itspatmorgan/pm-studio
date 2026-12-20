import type { Page } from 'playwright';
import { defineTake } from '../../src/modules/film/film.ts';

/** The sound prompt and the maker's own button aren't part of the story. */
export const quiet = (page: Page) =>
  page.evaluate(() => {
    const hide = () =>
      document
        .querySelectorAll('button')
        .forEach(b => /Maker$|Turn on sound$/.test(b.textContent ?? '') && (b.style.visibility = 'hidden'));
    new MutationObserver(hide).observe(document.body, { childList: true, subtree: true });
    hide();
  });

// Rua dos Azulejos: the street paints its name, a house is tiled, and a tile comes off the wall.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  alone: true,
  at: '2026-12-10T17:04:00Z',
  preroll: 600,
  async play({ page, mark, hold, click, drag, pointer, skip }) {
    await quiet(page);
    const { width, height } = page.viewportSize()!;
    pointer(false);
    mark('sign');
    await hold(7500);

    pointer(true);
    await click(page.getByRole('button', { name: /Design your house/ }).first());
    mark('tiles');
    await hold(1100);
    await click(page.getByRole('button', { name: /^Hispano-Moresque/ }).last());
    await hold(1000);
    await click(page.getByRole('button', { name: /^Modernist/ }).last());
    await hold(1000);
    await click(page.getByRole('button', { name: /^Facade Tiles, Painted/ }).last());
    await hold(1200);
    await click(page.locator('button[aria-label^=Close]').last());
    await skip(900);

    mark('walk');
    // Dragged, since the street snaps back to a house between a wheel's small steps.
    await drag({ x: 1640, y: 560 }, { x: 180, y: 560 }, 2600);
    await hold(900);
    const near = await page.locator('button[aria-label^="Inspect tile"]').evaluateAll((all, mid) => {
      const at = all
        .map((e, i) => ({ i, box: e.getBoundingClientRect() }))
        .sort((a, b) => Math.abs(a.box.x + a.box.width / 2 - mid) - Math.abs(b.box.x + b.box.width / 2 - mid))[0];
      return { x: at.box.x + at.box.width / 2, y: at.box.y, height: at.box.height };
    }, width / 2);
    mark('lift');
    await click({ x: near.x, y: Math.min(height * 0.45, near.y + near.height / 2) });
    await hold(1500);
    await drag({ x: width * 0.4, y: height * 0.45 }, { x: width * 0.6, y: height * 0.4 }, 1100);
    await hold(1200);
  },
});
