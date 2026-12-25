import type { Page } from 'playwright';
import type { Take } from '../../src/modules/film/take.ts';

/** The street's share card on its page in Visuals, one version at a time. */
const VERSIONS = ['h0qxs75bkxe5dcaf', 'xb875tq0xpcnybd7', 'g7yt8g8paema62dm'];
export const round = (n: 1 | 2 | 3) =>
  ({
    address: `/prototypes/fjyyzgfcb0h6dd6e/artifacts/${VERSIONS[n - 1]}`,
    viewport: { width: 1440, height: 900 },
    density: 2,
    preroll: 3000,
  }) satisfies Partial<Take>;

/** The page as it was in that round: the versions made after it aren't there yet, and it has no direction until it's given one
 *  with `directed`. Nothing done while filming is saved. */
export async function asOf(page: Page, n: 1 | 2 | 3) {
  await page.route(
    url => url.pathname.includes('/__studio/'),
    route => {
      if (route.request().method() === 'GET') return route.fallback();
      // Left unanswered, so what was pressed stays on the page and goes no further.
    },
  );
  await page.evaluate(n => {
    const label = (e: Element) => e.getAttribute('aria-label') ?? '';
    const hide = () => {
      for (const b of document.querySelectorAll('button[aria-label^="v0"]'))
        if (Number(label(b)[2]) > n) b.closest('li')?.style.setProperty('display', 'none');
      for (const e of document.querySelectorAll<HTMLElement>('main span, main button, main h2'))
        for (const word of e.childNodes)
          if (word.nodeType === 3 && word.nodeValue === '3' && e.getBoundingClientRect().top > 690)
            word.nodeValue = String(n);
      for (const b of document.querySelectorAll<HTMLElement>('main button'))
        if (
          /^Direction/.test(b.textContent ?? '') ||
          /^Add direction/.test(b.textContent ?? '') ||
          (n < 3 && label(b).startsWith(`Direction for v0${n}`))
        )
          b.style.setProperty('opacity', document.body.dataset.directed ? '1' : '0', 'important');
      requestAnimationFrame(hide);
    };
    hide();
  }, n);
}
export const directed = (page: Page) => page.evaluate(() => void (document.body.dataset.directed = 'yes'));
