import { defineTake } from '../../src/modules/film/film.ts';
import { opened, quiet, viewOf } from '../home-prototypes/quiet.ts';

// The street as it was left, and the system it's made with, one click away.
export default defineTake(import.meta, {
  ...opened,
  async play({ page, mark, hold, click, move, skip }) {
    await quiet(page);
    await viewOf(page).evaluate(() => {
      for (let e = document.querySelector('[class*=farCity]'); e; e = e.parentElement)
        if (e.scrollWidth > e.clientWidth + 500) e.scrollTo({ left: 0, behavior: 'instant' });
    });
    await page.evaluate(() => addEventListener('click', e => (e.stopImmediatePropagation(), e.preventDefault()), true));
    await move({ x: 760, y: 560 }, 0);
    await skip(1500);
    mark('street');
    await hold(1700);
    await click({ x: 148, y: 56 }, 900);
    mark('leaves');
    await hold(2000);
  },
});
