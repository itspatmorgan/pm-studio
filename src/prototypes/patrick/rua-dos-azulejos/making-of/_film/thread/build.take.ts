import type { Page, Take } from '@module/film';
import { quiet } from '../../../early-versions/_film/evolution/quiet.ts';
import { bare, GOLDEN, noGuitar, openForm, STREET } from './street.ts';

// Post 10. The swallow house built with Nano Banana, from the press of the button to the finished house. It was built for real once,
// as house-1798577150763. Filming it answers with the pictures that build made, so it costs nothing and is the same every time.
const HOUSE = 'http://localhost:5173/prototypes/patrick/rua-dos-azulejos/hosted-media/houses/house-1798577150763';
/** How long each picture takes to come, in the page's own time. Nano Banana took 10 and 16 seconds. */
const TILE = 4200;
const PHOTO = 9500;

async function picture(page: Page, end: string) {
  const answer = await page.request.get(`${HOUSE}${end}`);
  if (!answer.headers()['content-type']?.startsWith('image/')) throw new Error('The swallow house isn’t on this computer. Build one, and name it here.');
  return `data:image/jpeg;base64,${(await answer.body()).toString('base64')}`;
}

/** Waits in the page's time, which moves only as it's filmed. */
async function later(page: Page, ms: number) {
  const now = () => page.evaluate(() => performance.now());
  const until = (await now()) + ms;
  while ((await now()) < until) await new Promise(r => setTimeout(r, 40));
}

export default {
  address: STREET,
  viewport: { width: 1280, height: 720 },
  density: 1.75,
  alone: true,
  sound: true,
  at: GOLDEN,
  preroll: 11000,
  async before(page) {
    await noGuitar(page);
    await page.addInitScript(seconds => {
      // An empty page on the way there has nowhere to keep it.
      if (location.origin !== 'null') localStorage.setItem('rua-dos-azulejos:photo-seconds', `[${seconds}]`);
    }, PHOTO / 1000);
    const [tile, photo] = await Promise.all([picture(page, '-tile.jpg'), picture(page, '.jpg')]);
    await page.route(/\/__functions\/[^/]+\/(tile|house|night|save-house)$/, async route => {
      const asked = route.request().url().split('/').at(-1);
      if (asked === 'tile') {
        await later(page, TILE);
        await route.fulfill({
          json: {
            imageDataUrl: tile,
            title: 'Voo da Andorinha',
            curatorNote: 'A swallow in flight against an open field, with corner flourishes. It follows the brushwork of early eighteenth-century cobalt tiles.',
            palette: [
              { name: 'Deep Cobalt', mineral: 'Cobalt oxide', hex: '#1B3F8B' },
              { name: 'Cobalt Wash', mineral: 'Diluted cobalt silicate', hex: '#5B82B8' },
              { name: 'Tin White', mineral: 'Tin oxide opacifier', hex: '#F4F6F0' },
            ],
          },
        });
      } else if (asked === 'house') {
        await later(page, PHOTO);
        await route.fulfill({ json: { streetDataUrl: photo } });
      } else if (asked === 'save-house') await route.fulfill({ json: { id: 'filmed' } });
      else await route.fulfill({ status: 503, json: { error: 'Not while filming.' } });
    });
  },
  async play({ page, mark, hold, skip, click, move, pointer }) {
    await quiet(page);
    await openForm({ page, skip });
    for (const name of [/^Blue and White/, 'Next', /^Swallow/, 'Next', 'Finish']) {
      await page
        .locator('form')
        .getByRole('button', { name })
        .last()
        .evaluate(b => (b as HTMLElement).click());
      await skip(700);
    }
    await skip(1500);
    await move({ x: 900, y: 560 }, 10);
    mark('ready');
    await hold(500);
    await click(page.getByRole('button', { name: /Build with Nano Banana/ }), 800);
    mark('build');
    await hold(300);
    pointer(false);
    await hold(14_000);
    // The finished house has the street to itself.
    await bare(page);
    await hold(4000);
    mark('end');
  },
} satisfies Take;
