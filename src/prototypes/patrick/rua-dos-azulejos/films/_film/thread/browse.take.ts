import type { Take } from '@module/film';

// Post 12. The prototype itself: its overview, the canvas of early versions, how it was made, the sound desk, and the film the thread opened with.
export default {
  address: '/prototypes/fjyyzgfcb0h6dd6e',
  viewport: { width: 1280, height: 720 },
  density: 1.5,
  preroll: 9000,
  async play({ page, mark, hold, skip, click, move, pinch, scroll }) {
    const open = async (name: string, wait: number) => {
      await click(page.getByRole('link', { name, exact: true }).first(), 900);
      // What loads isn't filmed.
      await skip(wait);
    };
    await move({ x: 640, y: 420 }, 10);
    mark('overview');
    await hold(1500);
    await open('Evolution', 20_000);
    mark('canvas');
    await hold(900);
    await move({ x: 745, y: 350 }, 700);
    await pinch(0.5, 1800);
    await hold(900);
    await open('How It Was Made', 4000);
    mark('document');
    await move({ x: 760, y: 420 }, 600);
    await scroll(520, 1700);
    await hold(700);
    await open('Sound Design', 6000);
    mark('desk');
    await hold(1500);
    await open('Hook', 5000);
    // From its first frame. The version plays in a frame of its own.
    for (const frame of page.frames()) await frame.evaluate(() => document.querySelectorAll('video').forEach(v => void (v.currentTime = 0)));
    await skip(100);
    mark('hook');
    await move({ x: 1180, y: 520 }, 900);
    await hold(6500);
  },
} satisfies Take;
