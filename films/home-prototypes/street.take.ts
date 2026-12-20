import { defineTake } from '../../src/modules/film/film.ts';

// A prototype in the studio: it's used, it changes, and then it fills the window.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  at: '2026-12-10T17:04:00Z',
  preroll: 12_000,
  async play({ page, mark, hold, click, skip, pointer }) {
    const view = page.frames().find(f => f.url().includes('studio-preview'))!;
    const button = (name: RegExp) => view.getByRole('button', { name });
    // The maker's own button, the sound prompt and the name of the weather aren't part of the story.
    await view.evaluate(() => {
      const hide = () => {
        for (const e of document.querySelectorAll<HTMLElement>('div, span, p'))
          if (!e.childElementCount && e.textContent === 'Rain') e.style.visibility = 'hidden';
        for (const b of document.querySelectorAll('button'))
          if (/Maker$|Turn on sound$/.test(b.textContent ?? '')) b.style.visibility = 'hidden';
      };
      new MutationObserver(hide).observe(document.body, { childList: true, subtree: true, characterData: true });
      hide();
    });
    mark('street');
    await hold(700);
    await click(button(/Design your house/).first());
    await hold(900);
    await click(button(/^Hispano-Moresque/).last());
    mark('tiled');
    await hold(1000);
    await click(button(/^Modernist/).last());
    await hold(1600);
    await click(view.locator('button[aria-label^=Close]').last());
    await skip(1500);

    pointer(false);
    mark('dry');
    await hold(4000);
    await button(/^Weather/).click();
    await view.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.mouse.move(1000, 600);
    mark('rain');
    await hold(3500);

    pointer(true);
    mark('whole');
    await click(
      page
        .getByRole('button', { name: 'Immersive', exact: true })
        .or(page.getByRole('link', { name: 'Immersive', exact: true })),
    );
    await hold(4500);
  },
});
