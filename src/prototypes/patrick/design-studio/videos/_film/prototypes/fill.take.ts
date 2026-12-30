import type { Take } from '@module/film';
import { flatten, opened, viewOf } from './quiet.ts';

// What was asked for, arriving: the same bare wall, framed as it was. The city comes up behind it and the branch in front, and the
// camera draws back to the whole studio, as the film opened.
export default {
  ...opened,
  async play({ page, mark, hold, look, wide, pointer, skip }) {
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
    await hold(2900);
    wide();
    mark('back');
    await hold(4500);
  },
} satisfies Take;
