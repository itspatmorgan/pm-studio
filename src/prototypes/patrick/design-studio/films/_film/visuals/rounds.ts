import type { Page, Take } from '@module/film';

/** The street's share card on its page in Visuals, one version at a time. */
const VERSIONS = ['h0qxs75bkxe5dcaf', 'xb875tq0xpcnybd7', 'g7yt8g8paema62dm'];
/** What's asked for in the edit's notes, which the studio then shows as each version's direction. */
const ASKED = ['Too much like a screenshot. Show the tile sign.', 'Now show Lisbon behind it, as the lamps come on.'];
type Version = { studioId: string; status: string; direction?: string; live?: string };
type Visual = { versions: Version[]; selected: Version | null; live: Version | null };

/** `picked` is whether its third version has been picked yet, as it is today. */
export const round = (n: 1 | 2 | 3, picked = n === 3) =>
  ({
    address: `/prototypes/fjyyzgfcb0h6dd6e/artifacts/${VERSIONS[n - 1]}`,
    viewport: { width: 1440, height: 900 },
    density: 2,
    preroll: 3000,
    // The studio as it was in that round: the versions made after it aren't there yet, and none is picked or in use.
    async before(page: Page) {
      if (picked) return;
      await page.route('**/prototypes/manifest.json', async route => {
        const response = await route.fetch();
        const manifest = await response.json();
        const card = (manifest.contributions.visuals.visuals as Visual[]).find(v => v.versions.some(e => e.studioId === VERSIONS[0]))!;
        card.versions = card.versions
          .filter(v => VERSIONS.indexOf(v.studioId) < n)
          .map(({ live: _, ...v }) => ({ ...v, status: 'exploring', direction: ASKED[VERSIONS.indexOf(v.studioId)] }));
        card.selected = null;
        card.live = null;
        await route.fulfill({ response, json: manifest });
      });
    },
  }) satisfies Partial<Take>;

/** A round's version has no direction until it's given one with `directed`. Nothing done while filming is saved. */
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
