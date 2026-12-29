import type { Take } from '@module/film';
import { front } from './front.ts';

// Home as it opens, and the street opened from it.
export default {
  ...front,
  async play({ page, mark, hold, click, move, skip }) {
    // Clear of the pictures, which name themselves under the pointer.
    await move({ x: 640, y: 440 }, 0);
    await skip(500);
    mark('home');
    await hold(4300);
    // Pressing something here shows the press. Where it leads is the next thing in the cut.
    await page.evaluate(() => {
      const stop = (e: Event) =>
        document.body.dataset.let !== 'go' && (e.stopImmediatePropagation(), e.preventDefault());
      for (const kind of ['pointerdown', 'pointerup', 'mousedown', 'click']) addEventListener(kind, stop, true);
    });
    await click({ x: 560, y: 700 }, 800);
    mark('pressed');
    await hold(1200);
    await page.evaluate(() => {
      document.body.dataset.let = 'go';
      (document.elementFromPoint(560, 700)?.closest('button, a') as HTMLElement).click();
      document.body.dataset.let = '';
    });
    await skip(2500);
    mark('peek');
    await hold(800);
    await click(page.getByRole('dialog').getByRole('link', { name: 'Open Rua dos Azulejos' }), 900);
    mark('leaves');
    await hold(2000);
  },
} satisfies Take;
