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
- **The camera and pointer are added afterwards.** It's `still` unless `look` and `wide` direct it; `auto` frames what's
  pressed.
- **A shape crops, it doesn't rearrange.** For a vertical video of a page with a phone layout, film a take at a phone's
  size (`viewport`, `density`, `touch`) rather than cropping the desktop one.

## Making a film

A film is a folder in `films/` with its takes and an edit for each shape. One command films the takes its edits use, puts
them in the edits, and renders each one:

```sh
node src/modules/film/node/make.ts first-reel --draft      # 10 frames a second, to look at the cut
node src/modules/film/node/make.ts first-reel              # the real thing
node src/modules/film/node/make.ts first-reel --keep src/visuals/films/hosted-media/first-reel-v01 --still 3
```

- **Only what changed is filmed again**: a take whose script is newer than its footage, or that was only drafted. It can't
  tell that the page changed, so name those takes with `--refilm`.
- **A shot names its moment.** `data-from="tiles+0.5"` starts a shot half a second after the take's `tiles` mark, and
  `data-media-start` is written from it, so filming again doesn't move the cuts. A shot whose moment is gone, or that runs
  past its footage, stops the film.
- **`renders/<shape>.jpg` has a still of every second**, to look over before anyone watches it.

### What's kept

| | Where | Size for a 27-second reel |
| --- | --- | --- |
| Takes and edits | Git, in `films/` | Text, and the edit's fonts |
| Frames, footage, renders | This computer only, remade by the command | 1 to 2 GB, mostly frames, which `--keep` clears |
| The finished film and its picture | The project's `hosted-media/`, with [Media](../media/README.md) | 6 to 7 MB a shape |

`--keep` encodes the last full render to about a quarter of its size, with no difference to the eye, and refuses anything over
25 MB, the most the published site's host takes in one file. Everything kept is downloaded by each clone and build, so
keep a cut once it's worth showing, not every render. Keeping it again under the same name replaces it, and Media later
deletes the copy nothing lists.

A finished film is shown as a visual of the type Reel ([Visuals](../visuals/README.md#films)), where it's compared, picked
and given direction. Film knows nothing of Visuals: it writes to the folder it's given.

## What we've learned

- **Hold the camera still.** Automatic zooms went to tiny icons and made the page look as if it were changing, so `still` is the
  default. For a bigger interface, film a smaller `viewport` at a higher `density`.
- **Film a phone for a tall film.** A desktop page cropped to 9:16 can't be read. 432 × 768 at density 2.5 with `touch` works.
- **Let things load off camera.** `skip` before a page is seen, longer for a canvas: zoomed far out it shows names in place of
  pages, so zoom in first and give it 20 seconds.
- **Find a control by the end of its name.** An icon's name can come before the words, so match `/Turn on sound$/`.
- **Don't edit the studio while filming,** and film one take at a time (`make` does). Both make pages load late.
- **White pages vanish on a light ground.** Give the window a hairline.

## Limits

- Scrolling the browser animates itself (smooth scrolling, snapping to a place) keeps Chrome's own time. If a page snaps
  back under `scroll`, use `drag`.
- No sound is recorded, and the edits have no music yet.
- The edits load GSAP from a CDN, so rendering needs the network. HyperFrames' reporting is turned off by `make`.

The code adapted from scriptcam, and its license, are in [THIRD_PARTY.md](THIRD_PARTY.md).
