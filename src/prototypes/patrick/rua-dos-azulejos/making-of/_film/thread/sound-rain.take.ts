import type { Take } from '@module/film';
import { DESK } from './street.ts';

// To lay under a clip: rain on the street after dark, as the desk mixes it, without the guitar.
export default {
  address: DESK,
  alone: true,
  sound: { only: true },
  preroll: 4000,
  async play({ page, hold, skip }) {
    await page.getByRole('button', { name: 'Blue hour' }).first().click();
    await skip(3000);
    await page.getByRole('button', { name: 'Rain' }).first().click();
    await skip(3000);
    await page.getByRole('button', { name: 'Mute guitar' }).first().click();
    const line = (await page.locator('canvas').first().boundingBox())!;
    await page.mouse.click(line.x + (line.width * 84) / 120, line.y + line.height / 2);
    await skip(150);
    await page.getByRole('button', { name: /^Play/ }).first().click();
    await skip(1500);
    await hold(26_000);
  },
} satisfies Take;
