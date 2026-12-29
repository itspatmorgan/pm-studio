# Film

Films prototypes and Studio pages from a script, for reels, posts and page recordings. Nobody presses record: a take says
what to do, and the page's clock is moved on a frame at a time, so every frame is drawn however slow the machine is.

A film belongs to a prototype, so its script lives there, in a `_film/` folder beside the visual people watch:

```
src/prototypes/<person>/<prototype>/
  films/hero/
    v01.tsx, v02.tsx            its versions, as Visuals shows them
  films/_film/hero/             how it's made
    street.take.ts              what to film
    wide/index.html             the edit, one folder for each shape
  hosted-media/films/hero-v02.mp4
```

A folder that starts with an underscore isn't listed in the studio, and goes wherever its prototype goes when it's renamed, moved or duplicated.

```ts
// films/_film/hero/street.take.ts
import type { Take } from '@module/film';

export default {
  address: '/prototypes/<id>/artifacts/<id>',
  alone: true,
  async play({ page, mark, hold, click }) {
    mark('opens');
    await hold(2000);
    await click(page.getByRole('button', { name: 'Design your house' }));
  },
} satisfies Take;
```

```sh
pnpm film src/prototypes/ada/launch/films/_film/hero/street.take.ts --shape wide,tall
```

It needs a running studio, Google Chrome (or `CHROME_PATH`), and ffmpeg. It writes to `footage/<name>/` in the film's folder in the
cutting room ([Where files go](#where-files-go)), and clears what the last run left there:

| File | What it is |
| --- | --- |
| `wide.mp4`, `screen.mp4` (16:10), `square.mp4`, `tall.mp4` | The cuts asked for, with a pointer and a camera |
| `clean.mp4` | What was filmed, with neither, and what the cuts are drawn from |
| `sheet.jpg` | A still after each step, with what was pressed outlined |
| `track.json` | The pointer in each frame, every step and mark, and the page's problems |

`--again` cuts the last footage again without filming.

## Contract

- **A take says what to film.** `pnpm film` runs it; another take can import it and change its settings (`lib/take.ts` has every setting and call). It imports types from `@module/film`, and its own prototype's files. `page` is Playwright's, for finding things and setting up.
  Anything to be seen goes through the kit's calls, which film as they go.
- **Time only moves when a frame is taken.** Dates, timers, animation frames, CSS animations and videos are all held.
  `skip` runs the page off camera, at real speed or slower, so what it loads can arrive. `at` sets the page's own clock.
- **A slow load takes no time.** Each frame waits, with the clock held, for what the page has asked for (up to five seconds; not
  recordings, which stream as they play). So a film doesn't depend on how fast the machine was.
- **No frame is ever a file.** Each goes straight into `clean.mp4`, and is read back from it to be cut.
- **A page is filmed at the size it fills.** Unless a take sets `density`, it has just enough pixels for a still camera.
- **Chance repeats.** `Math.random` is seeded. Two runs of a take match closely, not bit for bit: what loads from the
  network can land a frame apart.
- **The camera and pointer are added afterwards.** The pointer is drawn large and each press leaves a ring, so a viewer who was looking
  elsewhere still sees it; storyboards show both. The camera is `still` unless `look` and `wide` direct it; `auto` frames what's
  pressed.
- **A shape crops, it doesn't rearrange.** For a vertical video of a page with a phone layout, film a take at a phone's
  size (`viewport`, `density`, `touch`) rather than cropping the desktop one.

## Making a film

The editing tools have their own package, so they add nothing to the studio's. Install them once:

```sh
cd src/modules/film/editing && pnpm install --ignore-workspace --ignore-scripts
```

A film is its takes and an edit for each shape. It's made in stages, each far cheaper to change than
the next, and whoever it's for says yes to one before the next is started:

| Stage | Command | What it makes | For a 27-second film in two shapes |
| --- | --- | --- | --- |
| Storyboard | `--board` | A picture of each shot as the film will frame it, with its words, length and what happens | 2 minutes; 2 seconds for new words or order |
| Rough cut | `--rough` | A small, choppy film, for its pace | 3 minutes; 1 MB a shape |
| Film | `--final` | The film, for a site and for a post | 8 minutes; 11 MB a shape |

```sh
pnpm film ada/launch/films/hero --board
```

- **Keep every round.** `--board --as v02` draws a storyboard under its own name, so the one before it can still be opened beside it. `--rough --as v03` does the same for a rough cut.
- **The edit is the script.** Write it and the takes first; a storyboard is drawn from them, so what's approved is what's made.
  `data-about` on a shot says what happens in it, and `data-still` is the second of it that stands for it (70% in unless set).
- **Only what changed is done again**: a take whose script, or a script it imports (from its own film or another), is newer
  than its footage, or that was only filmed roughly. It can't tell that the page changed, so name those takes with `--refilm`.
- **A take can be another film's.** `export default { ...light, theme: 'dark' } satisfies Take` films another take as it is in
  dark mode. So a film's dark version is a film beside it, `_film/hero-dark/`, whose takes import the light ones.
- **A shot names its moment.** `data-from="tiles+0.5"` starts a shot half a second after the take's `tiles` mark, and
  the start is worked out from it each time, so filming again doesn't move the cuts. A shot whose moment is gone, or that runs
  past its footage, stops the film.
- **`<shape>-sheet.jpg` has a still of every second**, to look over before anyone watches a cut.

### How one shot becomes the next

Shots cut straight. A shot with `data-enter` starts before the one it follows ends, and the time they share is how long the
change takes. `cuts.js`, run by every edit as `film(timeline)`, draws four, one for each reason to join two shots:

| `data-enter` | When | Example |
| --- | --- | --- |
| `dissolve` | The same place, later | A version arrives where the last one was |
| `grow` | Going into something: it opens out of `data-box`, a part of the shot before | A link's picture opens into its page |
| `into` | Coming back out: the shot before shrinks onto `data-box`, a part of this one | A button shrinks into its color in the system |
| `push` | The next of several alike, side by side | One component, then the next |

Boxes are `x y width height` in the film's pixels. `data-focus` is the part of the moving shot that lands on the box, so the
same sign, button or picture is in the same place on both sides of the cut.

A request is a note on the picture, typed and sent: `<div data-say="ask" class="clip ask" …><p>Take the blue from the
tiles.</p></div>`, or `data-say="done"` for the yes at the end, with a tick for the arrow. `<br>` breaks a line where it should.

A card that isn't footage, such as a link as it's shared, is an element with `class="clip shot"` and `data-shot`, drawn in
the edit's own HTML.

An edit names the design system it's drawn in, `<html data-system="uads">`. The system has the look of its films, the paper, ink and
note, in `assets/film/look.css`, beside its fonts. Each time a film is made, its edit is copied to the cutting room with that look, the
system's fonts and `cuts.js` in `assets/shared-copy/`, so the originals are what you edit.

### Made for the web

Films are for sites and social posts: H.264 at 1080p, which every browser plays and every network asks for. 30 frames a
second, unless the edit's root has `data-fps="60"` for motion that needs it, at twice the frames to film. One file serves
both: it can't be told from what was rendered, at under half the size.

### Where files go

| What | Where | Kept |
| --- | --- | --- |
| Takes and edits | `_film/`, in the prototype | In Git, as they're text |
| Footage, and the edits as assembled | The [cutting room](../cutting-room/README.md), at `<prototype>/films/<film>/` | Until `--clear`, since it can be filmed again (about 250 MB for a 27-second film in two shapes) |
| Cuts and storyboards | There too, in `renders/` | For good: they can't be made again exactly |
| The versions people watch | `hosted-media/films/`, in the prototype | In [Media](../../platform/modules/media/README.md) |

With Cutting room off, the middle two go to `node_modules/.cache/studio-film/`, so save what you want to keep with `--to`.

`--to` puts a stage's result in its prototype as it's made:

```sh
pnpm film patrick/design-studio/films/visuals --rough --as v02 --to visuals-v02
```

It copies the cut to `hosted-media/films/visuals-v02.mp4`, or the storyboard to `visuals-v02.json` with its pictures inside. With
[Media](../../platform/modules/media/README.md) on, the dev server uploads it, so everyone has it and the published studio plays it.
The library, `@module/film`, has what draws them: `Film` (silent, looping, still for anyone who asked for less motion, with the
player's controls on hover) and `Storyboard` (every shot on one sheet, each opening large). Both take the file's address and the size to
lay it out at. Each stage is a version of one visual of the type Reel or Demo clip, which are skills in UADS (`src/systems/uads/skills/`).

When a round of films is done, close it the same way each time:

1. **Keep every version, not only the last.** `pnpm media` says what isn't uploaded yet, and `pnpm media push` sends it. An approved
   film can't be made again exactly once the pages it shows have changed.
2. **Clear the footage** with `--clear` on each film. It can be filmed again from its takes; the cuts are kept.
3. **Delete contact sheets and test clips** from the film's `renders/`. The cuts and storyboards stay in the cutting room.

The home page films' first round, for scale: 28 versions kept (56 MB in the cloud), and 466 MB cleared from this computer.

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
- **One problem, from what's seen to what's asked to what changed.** Open on the problem as it looks, say it in plain words
  anyone would use, then show the change. End on a moment that answers the opening, such as the same link with its new picture.
- **Every cut says why.** Go into something through the thing clicked, and come back out through the same thing.
- **Hide by size as well as by words.** What's around a button can say the same as the button, and hiding it hid a whole street.
- **End at rest.** Stop whatever a page would do next, such as controls that arrive when an animation ends.
- **Give a request time to be read.** Typing takes 0.028 seconds a letter; hold it a second and a half after.
- **Stop a click where it leads, then cut.** Swallow the click in the take (`addEventListener('click', …, true)`) and cut to
  where it goes, so a page loading or a transition's empty frames are never filmed.
- **Change a system on the page, not in its files.** A film that shows a theme changing sets its variables in the take;
  say so in the film's notes, since the product does it another way.

## Limits

- A take finds things by their names, so a page whose words change can stop an older film's take. Its storyboard says which step.
- Scrolling the browser animates itself (smooth scrolling, snapping to a place) keeps Chrome's own time. If a page snaps
  back under `scroll`, use `drag`.
- No sound is recorded, and the edits have no music yet.
- The edits load GSAP from a CDN, so rendering needs the network. HyperFrames' reporting is turned off by `make`.

The code adapted from scriptcam, and its license, are in [THIRD_PARTY.md](THIRD_PARTY.md).
