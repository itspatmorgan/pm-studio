import type { Take } from '@module/film';
import { DESK } from './street.ts';

// Post 8. The sound desk by day, and what it plays: the street alone, the bells arriving at 0:20, the tram, then the guitar at 0:42.
export default {
  address: DESK,
  viewport: { width: 1280, height: 720 },
  alone: true,
  sound: true,
  preroll: 4000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await page.getByRole('button', { name: 'Day' }).first().click();
    await skip(3000);
    const seek = async (seconds: number) => {
      const line = (await page.locator('canvas').first().boundingBox())!;
      await page.mouse.click(line.x + (line.width * seconds) / 120, line.y + line.height / 2);
      await skip(150);
    };
    await seek(17.5);
    await page.getByRole('button', { name: /^Play/ }).first().click();
    await skip(600);
    mark('street');
    await hold(9500);
    await seek(71);
    await skip(300);
    mark('tram');
    await hold(7000);
    await seek(41);
    await skip(300);
    mark('guitar');
    await hold(20_000);
  },
} satisfies Take;
