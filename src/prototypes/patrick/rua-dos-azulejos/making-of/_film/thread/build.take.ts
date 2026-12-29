import type { Take } from '@module/film';

// Post 10. The lemon flower house's build, played again from Maker. It costs nothing.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  alone: true,
  at: '2026-12-29T16:20:00Z',
  preroll: 12000,
  async play({ page, mark, hold, skip, pointer }) {
    await page.getByRole('button', { name: /Maker/ }).first().click();
    await skip(800);
    await page.getByRole('tab', { name: /Replays/ }).click();
    await skip(500);
    await page.getByRole('button', { name: 'Play Flor de Limão Pombalina' }).click();
    pointer(false);
    mark('build');
    await hold(38000);
  },
} satisfies Take;
