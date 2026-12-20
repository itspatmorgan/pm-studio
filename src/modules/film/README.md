# Film

Films prototypes and Studio pages from a script, for reels, posts and page recordings. Nobody presses record: a take says
what to do, and the page's clock is moved on a frame at a time, so every frame is drawn however slow the machine is.

```ts
// films/<film>/street.take.ts
import { defineTake } from '../../src/modules/film/film.ts';

export default defineTake(import.meta, {
  address: '/prototypes/<id>/artifacts/<id>',
  alone: true,
  async play({ page, mark, hold, click }) {
    mark('opens');
    await hold(2000);
    await click(page.getByRole('button', { name: 'Design your house' }));
  },
});
```

```sh
node films/<film>/street.take.ts --shape wide,tall
```

It needs a running studio, Google Chrome (or `CHROME_PATH`), and ffmpeg. It writes to `out/<name>/` beside the take, which
Git ignores, and clears what the last run left there:

| File | What it is |
| --- | --- |
| `wide.mp4`, `square.mp4`, `tall.mp4` | The cuts asked for, with a pointer and a camera |
| `clean.mp4` | What was filmed, in full size, with neither |
| `sheet.jpg` | A still after each step, with what was pressed outlined |
| `track.json` | The pointer in each frame, every step and mark, and the page's problems |

`--fps 10` is a quick draft. `--again` cuts the last footage again without filming.

## Contract

- **A take is a program.** Running its file films it; another take can import it and change its settings (`take.ts` has every setting and call). `page` is Playwright's, for finding things and setting up.
  Anything to be seen goes through the kit's calls, which film as they go.
- **Time only moves when a frame is taken.** Dates, timers, animation frames, CSS animations and videos are all held.
  `skip` runs the page off camera, at real speed or slower, so what it loads can arrive. `at` sets the page's own clock.
- **Chance repeats.** `Math.random` is seeded. Two runs of a take match closely, not bit for bit: what loads from the
  network can land a frame apart.
- **The camera and pointer are added afterwards.** `auto` frames what's pressed; `look` and `wide` direct it by hand;
  `still` leaves it alone.
- **A shape crops, it doesn't rearrange.** For a vertical video of a page with a phone layout, film a take at a phone's
  size (`viewport`, `density`, `touch`) rather than cropping the desktop one.

## Limits

- Scrolling the browser animates itself (smooth scrolling, snapping to a place) keeps Chrome's own time. If a page snaps
  back under `scroll`, use `drag`.
- A canvas shows names in place of pages when zoomed far out. Zoom in and `skip` before filming it.
- No sound is recorded.

## Editing

Takes are cut together elsewhere. `films/` has its own package with [HyperFrames](https://github.com/heygen-com/hyperframes)
(Apache-2.0), so it adds nothing to the studio's. See `films/README.md`.

The code adapted from scriptcam, and its license, are in [THIRD_PARTY.md](THIRD_PARTY.md).
