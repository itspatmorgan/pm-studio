import { defineTake } from '../../src/modules/film/film.ts';
import { flatten, opened, viewOf } from './quiet.ts';

// What was asked for, arriving: the same blank wall, framed as it was, and then the city comes up behind it and the branch in front.
export default defineTake(import.meta, {
  ...opened,
  async play({ page, mark, hold, look, pointer, skip }) {
    await flatten(page);
    await look({ x: 560, y: 520 }, 1.5);
    await skip(1500);
    pointer(false);
    mark('flat');
    await hold(1100);
    await viewOf(page).evaluate(() => {
      const ease = 'cubic-bezier(0.2, 0.7, 0.1, 1)';
      const arrive = (part: string, from: string, duration: number, delay: number) => {
        for (const e of document.querySelectorAll<HTMLElement>(`[class*=${part}]`)) {
          e.style.setProperty('opacity', '1', 'important');
          e.animate([{ transform: from }, { transform: 'none' }], { duration, delay, easing: ease, fill: 'backwards' });
        }
      };
      arrive('farCity', 'translateY(105%)', 1700, 0);
      arrive('nearBranch', 'translate(-90%, -45%) rotate(-14deg)', 1500, 950);
      for (const e of document.querySelectorAll<HTMLElement>('[class*=haze]')) {
        e.style.setProperty('opacity', '1', 'important');
      }
    });
    mark('fills');
    await hold(6500);
  },
});
