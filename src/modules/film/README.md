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
| `clean.mp4` | What was filmed, with neither, and what the cuts are drawn from |
| `sheet.jpg` | A still after each step, with what was pressed outlined |
| `track.json` | The pointer in each frame, every step and mark, and the page's problems |

`--again` cuts the last footage again without filming.

## Contract

- **A take is a program.** Running its file films it; another take can import it and change its settings (`take.ts` has every setting and call). `page` is Playwright's, for finding things and setting up.
  Anything to be seen goes through the kit's calls, which film as they go.
- **Time only moves when a frame is taken.** Dates, timers, animation frames, CSS animations and videos are all held.
  `skip` runs the page off camera, at real speed or slower, so what it loads can arrive. `at` sets the page's own clock.
- **A slow load takes no time.** Each frame waits, with the clock held, for what the page has asked for (up to five seconds; not
  recordings, which stream as they play). So a film doesn't depend on how fast the machine was.
- **No frame is ever a file.** Each goes straight into `clean.mp4`, and is read back from it to be cut.
- **A page is filmed at the size it fills.** Unless a take sets `density`, it has just enough pixels for a still camera.
- **Chance repeats.** `Math.random` is seeded. Two runs of a take match closely, not bit for bit: what loads from the
  network can land a frame apart.
- **The camera and pointer are added afterwards.** It's `still` unless `look` and `wide` direct it; `auto` frames what's
  pressed.
- **A shape crops, it doesn't rearrange.** For a vertical video of a page with a phone layout, film a take at a phone's
  size (`viewport`, `density`, `touch`) rather than cropping the desktop one.

## Making a film

A film is a folder in `films/` with its takes and an edit for each shape. It's made in stages, each far cheaper to change than
the next, and whoever it's for says yes to one before the next is started:

| Stage | Command | What it makes | For a 27-second film in two shapes |
| --- | --- | --- | --- |
| Storyboard | `--board` | A picture of each shot as the film will frame it, with its words, length and what happens | 2 minutes; 2 seconds for new words or order |
| Rough cut | `--rough` | A small, choppy film, for its pace | 3 minutes; 1 MB a shape |
| Film | `--final` | The film for the web, and its master | 8 minutes; 7 MB and 24 MB a shape |
| Approved | `--approve --still 3` | The master put away, the film's picture, and the footage cleared | 250 MB of working files down to about 20 |

```sh
node src/modules/film/node/make.ts first-reel --board
```

- **The edit is the script.** Write it and the takes first; a storyboard is drawn from them, so what's approved is what's made.
  `data-about` on a shot says what happens in it, and `data-still` is the second of it that stands for it (70% in unless set).
- **Only what changed is done again**: a take whose script is newer than its footage, or that was only filmed roughly. It
  can't tell that the page changed, or a script the take imports, so name those takes with `--refilm`.
- **A shot names its moment.** `data-from="tiles+0.5"` starts a shot half a second after the take's `tiles` mark, and
  `data-media-start` is written from it, so filming again doesn't move the cuts. A shot whose moment is gone, or that runs
  past its footage, stops the film.
- **`<shape>-sheet.jpg` has a still of every second**, to look over before anyone watches a cut.

### Made for the web

Films are for sites and social posts: H.264 at 1080p, which every browser plays and every network asks for. 30 frames a
second, unless the edit's root has `data-fps="60"` for motion that needs it, at twice the frames to film. The web copy is
about a quarter of the master and can't be told from it.

### Where files go

| | Where |
| --- | --- |
| Takes and edits | Git: text, and the edit's fonts |
| Everything a film is made with, and every cut | `films/<film>/` on this computer only. `--approve` clears the footage |
| The master of an approved film | `films/archive/`, dated. Git ignores it: make it a folder, or a link to one that's synced, such as `ln -s "<Google Drive>/films" films/archive` |
| A film that's on a site | That site's `hosted-media/`, with [Media](../media/README.md): `--place src/prototypes/<person>/<site>/hosted-media/<name>` |

Keep the master because a film can't be made again exactly once its pages change. Only a film that's on a site goes to Media,
since every clone, build and deploy downloads what's there; one over 25 MB is refused, the most the published site's host takes.

### Looking at a film

While `pnpm dev` runs, `/films/<film>/<file>` is a file in that film's `renders/` (`vite.ts`), so a page in the studio shows the
latest cut with no copy made. Nothing is added to the build, so the published site has no film there, only what a page shows in its place.
Visuals shows all three stages as versions of one visual of the type Reel ([Visuals](../visuals/README.md#films)). Film
knows nothing of Visuals.

## What we've learned

- **Hold the camera still.** Automatic zooms went to tiny icons and made the page look as if it were changing, so `still` is the
  default. For a bigger interface, film a smaller `viewport` at a higher `density`.
- **Film a phone for a tall film.** A desktop page cropped to 9:16 can't be read. 432 × 768 at density 2.5 with `touch` works.
- **Bring a canvas in off camera.** Zoomed far out it shows names in place of pages, so zoom in and `skip` 20 seconds first.
- **Film the page at its own density.** At half of it the 3D tile in Rua dos Azulejos wasn't drawn at all. A rough cut takes smaller
  pictures of the same page instead.
- **Agree on the storyboard.** A wrong shot costs seconds there and minutes after.
- **Find a control by the end of its name.** An icon's name can come before the words, so match `/Turn on sound$/`.
- **Don't edit the studio while filming.** It reloads the page being filmed.
- **White pages vanish on a light ground.** Give the window a hairline.

## Limits

- Scrolling the browser animates itself (smooth scrolling, snapping to a place) keeps Chrome's own time. If a page snaps
  back under `scroll`, use `drag`.
- No sound is recorded, and the edits have no music yet.
- The edits load GSAP from a CDN, so rendering needs the network. HyperFrames' reporting is turned off by `make`.

The code adapted from scriptcam, and its license, are in [THIRD_PARTY.md](THIRD_PARTY.md).
