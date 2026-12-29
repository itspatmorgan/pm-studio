import type { Take } from '@module/film';
import { DESK } from './street.ts';

// Post 8. The sound desk at blue hour, and what it plays: the street alone, the bells arriving at 0:20, then the tram.
export default {
  address: DESK,
  viewport: { width: 1280, height: 720 },
  alone: true,
  sound: true,
  preroll: 4000,
  async play({ page, mark, hold, skip, pointer }) {
    pointer(false);
    await page.getByRole('button', { name: 'Blue hour' }).first().click();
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
    await hold(12_000);
  },
} satisfies Take;
