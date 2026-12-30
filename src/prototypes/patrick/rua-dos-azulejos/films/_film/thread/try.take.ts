import type { Take } from '@module/film';

// Post 11. The empty house on the live site, designed and one press from the street. Send to the street is reached for and never pressed. Pressing it would put this house in Patrick's inbox.
export default {
  address: 'https://studio.itspatmorgan.com/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1280, height: 720 },
  density: 1.75,
  at: '2026-12-29T12:30:00Z',
  preroll: 0,
  async before(page) {
    // Nothing is sent to the site, whatever happens here.
    await page.route('**/*', route => (route.request().method() === 'GET' ? route.fallback() : route.abort()));
  },
  async play({ page, mark, hold, skip, click, move, pointer }) {
    pointer(false);
    await skip(11_000);
    const street = page.frames().find(frame => frame !== page.mainFrame() && frame.url().includes('studio-preview'))!;
    await street
      .getByRole('button', { name: /^Design your house/ })
      .first()
      .evaluate(b => (b as HTMLElement).click());
    await skip(3000);
    const pick = (name: string | RegExp) => street.locator('form').getByRole('button', { name }).last();
    await move({ x: 980, y: 520 }, 10);
    pointer(true);
    mark('empty');
    await hold(600);
    await click(pick(/^Facade Tiles, Stenciled/), 600);
    await hold(800);
    await click(pick('Next'), 500);
    await hold(300);
    await click(pick(/^Leaves/), 600);
    await hold(800);
    await click(pick('Next'), 500);
    await hold(400);
    await click(pick('Finish'), 600);
    mark('finish');
    await hold(1100);
    await move(street.getByRole('button', { name: 'Send to the street' }).first(), 1100);
    mark('send');
    await hold(1800);
  },
} satisfies Take;
