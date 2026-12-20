import { defineTake } from '../../src/modules/film/film.ts';
import { quiet, viewOf } from './quiet.ts';

// The opening before it had any depth: the painted wall with nothing behind it. It's today's, with the city and the branch
// taken away, because the version that had only a wall was never kept.
export default defineTake(import.meta, {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/k7m4p9r2v5w8x3z6',
  viewport: { width: 1440, height: 900 },
  density: 2,
  at: '2026-12-10T17:04:00Z',
  preroll: 14_000,
  async play({ page, mark, hold, click, look, skip }) {
    await quiet(page);
    const view = viewOf(page);
    await view.addStyleTag({
      content: '[class*=farCity], [class*=nearBranch], [class*=haze] { opacity: 0 !important }',
    });
    await view.evaluate(() => {
      for (let e = document.querySelector('[class*=farCity]'); e; e = e.parentElement)
        if (e.scrollWidth > e.clientWidth + 500) e.scrollTo({ left: 0, behavior: 'instant' });
    });
    await skip(1500);
    mark('flat');
    await hold(500);
    await click({ x: 520, y: 420 }, 900);
    mark('ask');
    await look({ x: 560, y: 520 }, 1.5);
    await hold(4500);
  },
});
