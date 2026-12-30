import type { Take } from '@module/film';
import { held } from './front.ts';
import { opened, quiet, viewOf } from '../prototypes/quiet.ts';

// The street as it was left, with its share card beside it in the same navigation.
export default {
  ...opened,
  // Evening, so the street has its lamps lit.
  dark: { at: '2026-12-10T17:45:00Z' },
  async play({ page, mark, hold, click, move, skip }) {
    await quiet(page);
    await viewOf(page).evaluate(() => {
      for (let e = document.querySelector('[class*=farCity]'); e; e = e.parentElement)
        if (e.scrollWidth > e.clientWidth + 500) e.scrollTo({ left: 0, behavior: 'instant' });
    });
    await held(page);
    await move({ x: 760, y: 560 }, 0);
    await skip(1500);
    mark('street');
    await hold(2700);
    await click(page.getByRole('link', { name: /Share Card$/ }).first(), 900);
    mark('leaves');
    await hold(2000);
  },
} satisfies Take;
