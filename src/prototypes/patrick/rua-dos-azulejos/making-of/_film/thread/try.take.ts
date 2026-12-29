import type { Take } from '@module/film';

// Post 11. The street as its link opens it, on the live site: arriving, finishing a house, and the lookout. Send to the street is
// reached for and never pressed. Pressing it would put this house in Patrick's inbox.
export default {
  address: 'https://studio.itspatmorgan.com/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1280, height: 720 },
  density: 1.75,
  at: '2026-12-29T17:50:00Z',
  preroll: 0,
  async before(page) {
    // Nothing is sent to the site, whatever happens here.
    await page.route('**/*', route => (route.request().method() === 'GET' ? route.fallback() : route.abort()));
  },
  async play({ page, mark, hold, skip, click, move, pointer }) {
    pointer(false);
    mark('opening');
    await hold(11_000);
    const street = page.frames().find(frame => frame !== page.mainFrame() && frame.url().includes('studio-preview'))!;
    const press = (name: string | RegExp) =>
      street
        .getByRole('button', { name })
        .first()
        .evaluate(b => (b as HTMLElement).click());
    await press(/^Design your house/);
    await skip(2500);
    for (const name of [/^Facade Tiles, Stenciled/, 'Next', /^Leaves/, 'Next']) {
      await street
        .locator('form')
        .getByRole('button', { name })
        .last()
        .evaluate(b => (b as HTMLElement).click());
      await skip(900);
    }
    await skip(1500);
    await move({ x: 980, y: 520 }, 10);
    pointer(true);
    mark('colors');
    await hold(400);
    await click(street.locator('form').getByRole('button', { name: 'Finish' }), 700);
    await hold(1100);
    await move(street.getByRole('button', { name: 'Send to the street' }).first(), 1100);
    await hold(900);
    pointer(false);
    await press('Back to street');
    await skip(1500);
    await street.evaluate(() => {
      const along = [...document.querySelectorAll('*')].find(e => e.scrollWidth > e.clientWidth + 3000)!;
      along.scrollLeft = along.scrollWidth;
    });
    await skip(2000);
    mark('lookout');
    await hold(3000);
  },
} satisfies Take;
