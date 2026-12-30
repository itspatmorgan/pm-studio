import type { Kit, Page } from '@module/film';

export const STREET = '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6';
export const DESK = '/prototypes/fjyyzgfcb0h6dd6e/artifacts/c27fcchhr1jqxt8t';
/** The middle of the day in Lisbon, which every clip is filmed in unless it's about the light. */
export const DAY = '2026-12-29T12:30:00Z';

/** Adds to the page's style, or replaces what was added under the same name. */
export const style = (page: Page, css: string, name = 'film') =>
  page.evaluate(
    ([css, name]) => {
      const kept = document.getElementById(name!) ?? document.head.appendChild(Object.assign(document.createElement('style'), { id: name }));
      kept.textContent = css!;
    },
    [css, name],
  );

/** The street with nothing over it. */
export const bare = (page: Page) =>
  style(
    page,
    '[class*=dock],[class*=barDesign],[class*=_houses_],[class*=_explore_],[class*=soundControl],[class*=soundHint],nav,[class*=streetNav],[class*=eticle],[class*=streetMarker],[class*=makerButton],[class*=emptyLotPill],[class*=tourButton]{visibility:hidden!important}',
    'bare',
  );

/** Four seconds of nothing, in bytes. */
const SILENCE = 48_000 * 2 * 4;
/** Records the street without its guitar, which would come and go under a cut. */
export const noGuitar = async (page: Page) => {
  const wav = Buffer.alloc(44 + SILENCE);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + SILENCE, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(48_000, 24);
  wav.writeUInt32LE(96_000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(SILENCE, 40);
  await page.route(/\/sounds\/guitar-\d\.\w+$/, route => route.fulfill({ contentType: 'audio/wav', body: wav }));
};

/** Presses something without the pointer going there. */
export const press = (page: Page, name: string) =>
  page
    .locator(`button[aria-label^="${name}"]`)
    .first()
    .evaluate(b => (b as HTMLElement).click());

/** Opens the form that designs a house, off camera. */
export async function openForm({ page, skip }: Pick<Kit, 'page' | 'skip'>) {
  await page
    .getByRole('button', { name: /Design your house/ })
    .first()
    .evaluate(b => (b as HTMLElement).click());
  await skip(2500);
}

/** Changes the light, off camera, until it's this one. */
export async function lightTo({ page, skip }: Pick<Kit, 'page' | 'skip'>, name: string) {
  const light = page.locator('button[aria-label^="Light"]').first();
  for (let i = 0; i < 6; i++) {
    if ((await light.getAttribute('aria-label'))?.includes(name)) return;
    await press(page, 'Light');
    await skip(300);
  }
  throw new Error(`The street has no light called ${name}.`);
}

/** Walks along the street: to a house, by the tradition or title on its tile, on by a distance, or to its end. Over time, it sets off and
 *  arrives gently. */
export const walk = (page: Page, to: string | number, ms = 0) =>
  page.evaluate(
    ([to, ms]) => {
      const street = [...document.querySelectorAll<HTMLElement>('*')].find(e => e.scrollWidth > e.clientWidth + 3000)!;
      street.style.scrollSnapType = 'none';
      street.style.scrollBehavior = 'auto';
      const from = street.scrollLeft;
      let by = to as number;
      if (to === 'end') by = street.scrollWidth - street.clientWidth - from;
      else if (typeof to === 'string') {
        const house = document.querySelector(`button[aria-label^="Inspect tile from ${to}"]`)!.parentElement!.getBoundingClientRect();
        by = house.left + house.width / 2 - innerWidth / 2;
      }
      if (!ms) {
        street.scrollLeft = from + by;
        return;
      }
      const began = performance.now();
      const step = () => {
        const share = Math.min(1, (performance.now() - began) / (ms as number));
        // An even pace between a slow start and a slow stop, each a sixth of the way.
        const [ease, pace] = [1 / 6, 1 / (1 - 1 / 6)];
        const gone = share < ease ? (pace * share * share) / (2 * ease) : share > 1 - ease ? 1 - (pace * (1 - share) * (1 - share)) / (2 * ease) : pace * (share - ease / 2);
        street.scrollLeft = from + by * gone;
        if (share < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
    [to, ms] as const,
  );
