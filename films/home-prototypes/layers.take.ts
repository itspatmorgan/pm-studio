import { defineTake } from '../../src/modules/film/film.ts';

// The canvas where the opening is worked out: the same frame pulled apart into its five layers, and the branch picked out.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/pkggwn6fjpkafgaz',
  viewport: { width: 1440, height: 900 },
  density: 2,
  preroll: 6000,
  async play({ page, mark, hold, click, look, skip }) {
    // It opens showing everything. Come in on the opening's layers off camera.
    const zoom = async () =>
      Number.parseInt(
        await page
          .getByText(/^\d+%$/)
          .first()
          .innerText(),
        10,
      );
    await page.mouse.move(567, 311);
    await page.keyboard.down('Control');
    for (let i = 0; i < 60 && (await zoom()) < 33; i++) {
      await page.mouse.wheel(0, -4);
      await skip(50);
    }
    await page.keyboard.up('Control');
    await skip(4000);
    mark('layers');
    await hold(900);
    await look({ x: 960, y: 520 }, 1.5);
    await hold(700);
    await click({ x: 1080, y: 470 }, 800);
    mark('branch');
    await hold(4500);
  },
});
