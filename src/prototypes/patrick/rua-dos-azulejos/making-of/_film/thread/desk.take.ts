import type { Take } from '@module/film';

// Post 8. The sound desk at blue hour: the street alone, the bells arriving, then the tram. Marks say where the playhead
// is, so street-dusk.wav (sound.mjs.txt) can be laid under the same moments.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e/artifacts/c27fcchhr1jqxt8t',
  alone: true,
  preroll: 4000,
  async play({ page, mark, hold, skip, pointer }) {
    // The playhead follows the sound card's clock, which runs on while frames are held. This gives it the page's.
    await page.evaluate(() =>
      Object.defineProperty(BaseAudioContext.prototype, 'currentTime', {
        get: () => performance.now() / 1000,
      }),
    );
    pointer(false);
    await page.getByRole('button', { name: 'Blue hour' }).first().click();
    await skip(2500);
    const seek = async (seconds: number) => {
      const line = (await page.locator('canvas').first().boundingBox())!;
      await page.mouse.click(line.x + (line.width * seconds) / 120, line.y + line.height / 2);
      await skip(100);
    };
    await seek(16);
    await page.getByRole('button', { name: /play/i }).first().click();
    mark('street at 16');
    await hold(9000);
    await seek(72);
    mark('tram at 72');
    await hold(6000);
  },
} satisfies Take;
