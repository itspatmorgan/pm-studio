# Videos

Films prototypes and Studio pages from a script, for reels, posts and page recordings. Nobody presses record: a take says
what to do, and the page's clock is moved on a frame at a time, so every frame is drawn however slow the machine is.

A video belongs to a prototype, so its script lives there, in a `_film/` folder beside the video people open:

```
src/prototypes/<person>/<prototype>/
  videos/hero.otio              the video, as the studio lists and opens it
  videos/_film/hero/            how it's made
    street.take.ts              what to film
    wide/index.html             the edit, one folder for each shape
    rounds.json                 what each finished version was made from, written by pnpm film
  hosted-media/videos/hero.mp4  the finished video, with hero.jpg, its still
```

A folder that starts with an underscore isn't listed in the studio, and goes wherever its prototype goes when it's renamed, moved or duplicated.

```ts
// videos/_film/hero/street.take.ts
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
pnpm film src/prototypes/ada/launch/videos/_film/hero/street.take.ts --shape wide,tall
```

It needs a running studio, Google Chrome (or `CHROME_PATH`), and ffmpeg. It writes to `footage/<name>/` in the video's folder in the
cutting room ([Where files go](#where-files-go)), and clears what the last run left there:

| File | What it is |
| --- | --- |
| `wide.mp4`, `screen.mp4` (16:10), `square.mp4`, `tall.mp4` | The cuts asked for, with a pointer and a camera |
| `clean.mp4` | What was filmed, with neither, and what the cuts are drawn from |
| `sound.wav` | What the page played, for a take with `sound` |
| `sheet.jpg` | A still after each step, with what was pressed outlined |
| `failed.png` | The page as it was when the script stopped, if it did. The message says how far in, and what had gone wrong on the page |
| `track.json` | The pointer in each frame, every step and mark, and the page's problems |

`--again` cuts the last footage again without filming.

## Contract

- **A take says what to film.** `pnpm film` runs it; another take can import it and change its settings (`lib/take.ts` has every setting and call). It imports types from `@module/film`, and its own prototype's files. `page` is Playwright's, for finding things and setting up.
  Anything to be seen goes through the kit's calls, which film as they go.
- **Time only moves when a frame is taken.** Dates, timers, animation frames, CSS animations and videos are all held.
  `skip` runs the page off camera, at real speed or slower, so what it loads can arrive. `at` sets the page's own clock.
- **The page draws once for each frame**, so what a script moves goes at an even pace, and the same take films the same way twice (`clock.ts`). Chrome isn't held to the screen's refresh, which would double the wait for a frame.
- **A page that holds still costs little.** A small picture says whether anything moved since the last frame, and if nothing did, the last full one is used again. In a video of an interface that's often close to half the frames.
- **A slow load takes no time.** Each frame waits, with the clock held, for what the page has asked for (up to five seconds; not
  recordings, which stream as they play). So a video doesn't depend on how fast the machine was.
- **No frame is ever a file.** Each goes straight into `clean.mp4`, and is read back from it to be cut.
- **A page is filmed at the size it fills.** Unless a take sets `density`, it has just enough pixels for a still camera.
- **Sound is recorded in step.** With `sound: true`, what the page plays (Web Audio) is rendered as far as each frame's time and no further, so a tap is heard
  on the frame it's seen. `sound: { only: true }` draws nothing, for a take to lay under others. `node/sound.ts` has how.
- **Chance repeats.** `Math.random` is seeded. Two runs of a take match closely, not bit for bit: what loads from the
  network can land a frame apart.
- **The camera and pointer are added afterwards.** The pointer is drawn large and each press leaves a ring, so a viewer who was looking
  elsewhere still sees it; storyboards show both. The camera is `still` unless `look` and `wide` direct it; `auto` frames what's
  pressed.
- **A shape crops, it doesn't rearrange.** For a vertical video of a page with a phone layout, film a take at a phone's
  size (`viewport`, `density`, `touch`) rather than cropping the desktop one.

## Making a video

A video is its takes and an edit for each shape. It's made in stages, each far cheaper to change than
the next, and whoever it's for says yes to one before the next is started:

| Stage | Command | What it makes | For a 27-second video in two shapes |
| --- | --- | --- | --- |
| Storyboard | `--board` | A picture of each shot as the video will frame it, with its words, length and what happens | 2 minutes; 2 seconds for new words or order |
| Rough cut | `--rough` | A small, choppy video, for its pace | 2 minutes; 1 MB a shape |
| Video | `--final` | The video, for a site and for a post | 3 minutes; 11 MB a shape |

```sh
pnpm film ada/launch/videos/hero --new --shape screen
pnpm film ada/launch/videos/hero --board
```

`--new` starts one: its file, and a take and an edit to fill in, in the look of the design system that has one. Takes are filmed a few at a time, and each video is put together as soon as its own are done, so make several videos with one command rather than several at once.

- **A video is one artifact**, `videos/hero.otio`, which `--new` starts. **Video**, under the “+” beside Artifacts, makes only that file, and its page offers a prompt for your agent; `--new` with its name then fills it in. It plays live from its script ([Directing a video as it plays](#directing-a-video-as-it-plays)), so its pace is settled there, with nothing rendered.
- **`--final --add` finishes it.** The finished video goes in `hosted-media/videos/hero.mp4`, with its still beside it. The video's card, its page where the footage isn't, the thread it's in and the published studio all play that one.
  It's the video's next version, such as v04, and the current one. `rounds.json` has what it was made from.
  `--note "…"` says why it was made, which is the gist of what they said about the version before, and shows beside it in the video's list of versions.
- **Two files of the current version are online:** the full one, which is the one that's kept, and a web copy made from it ([Full and web](#full-and-web)). An earlier version's full one stays in the cutting room, where the video's page plays and downloads it. `--current v02` makes an older one current again, as **Make current** on that version does, on a computer that has it.
- **A video made before videos were artifacts** has no `.otio` file. Its versions are a visual's, one for each stage it was added at, and `--add` makes the next one. Give it a video file when it's next worked on.
- **The edit is the script.** Write it and the takes first; a storyboard is drawn from them, so what's approved is what's made.
  `data-about` on a shot says what happens in it, and `data-still` is the second of it that stands for it (70% in unless set).
- **Only what changed is done again**: a take whose script, or a script it imports (from its own video or another), isn't what
  its footage was filmed from, or that was only filmed roughly. It can't tell that the page changed, so name those takes with `--refilm`.
- **Light and dark are one video.** The same script is filmed in dark when it's exported in dark. Look at dark early, with
  `--board --dark` and `--rough --dark`: fixing it after the final cut changes a script that was approved. A take that needs more than the
  theme says so: `dark: { at: '2026-12-10T17:45:00Z' }` films it in the evening. What an edit draws itself, such as a message on
  paper, has its dark look in its own CSS, under `[data-theme='dark']`.
- **The page can be as it was.** `before` runs before the page opens and can answer what it asks for differently, such as the
  studio's `prototypes/manifest.json` without the versions made since. The page then draws itself, so nothing has to be hidden.
- **A take can be another video's**, with its own settings: `export default { ...street, touch: true } satisfies Take`.
- **A shot names its moment.** `data-from="tiles+0.5"` starts a shot half a second after the take's `tiles` mark, and
  the start is worked out from it each time, so filming again doesn't move the cuts. A shot whose moment is gone, or that runs
  past its footage, stops the video.
- **Look before anyone watches.** `<cut>-sheet.jpg` has a still of every second, `<cut>-opening.jpg` has the first three seconds, which is all someone scrolling past gives it, and `<cut>-cuts.jpg` has every change from one shot to
  the next, up close: just before it, through it and just after. What it prints as `Look at this` is a mistake a video has had before.

### A set of videos

Videos cut from the same takes, such as a thread's clips, share one script, with a folder for each: `videos/_film/thread/03-wall/wide/index.html`. A take several of them use is filmed once.
Each is still a video of its own, named without its number:

```
videos/
  thread.tsx                    where they're going, as a view
  wall.otio                     one video
  tile.otio
  _film/thread/                 the takes, and a folder for each video: 03-wall, 04-tile
```

```sh
pnpm film ada/launch/videos/thread --rough --cut 03
pnpm film ada/launch/videos/thread --final --add --cut 03,04 --note "03: Only the tile's sounds" --note "04: End on the house by itself"
pnpm film ada/launch/videos/thread --status
```

`--status` says where each stands: its versions, which is current and why each was made, whether its script has changed since the newest, and its link.

What the set is for, such as the thread or the page the videos go on, is an ordinary view beside them, built in the prototype, so they're judged where they'll be seen. It plays each video's finished version from `hosted-media/videos/`,
and gives a video its `src` only once it's scrolled near, since a page of videos otherwise downloads them all. `src/prototypes/patrick/rua-dos-azulejos/videos/thread.tsx` is one to copy.

### A round of notes

Feedback usually comes in chat, about several videos at once, while someone watches. Each round goes the same way:

1. **Split it** into a note for each video, and start from `--status`.
2. **Change the scripts.** Draw a new or changed take with `--board` first: a picture takes seconds, and filming it to find the wrong zoom takes minutes.
3. **Settle the pace live**, then finish them together, in one command with a `--note` for each: `--final --add`. Run a final in the background, since it takes minutes.
4. **Look** at the sheets, the opening's first, and listen to any sound that changed.
5. **Answer with links**, video by video, saying what changed since the round they saw. A video that shows another one, such as a look around the studio, is out of date when that one changes: make it last.

### Directing a video as it plays

A video can be an artifact of its prototype, `<name>.otio`. Opened in a local studio, it plays from its edit and its footage, with nothing rendered (`live.js`): a change to the edit, by hand on
the page or in its files, shows in a moment. So settle the pace here, and finish it with `--final --add` once it's right. Where there's no footage, such as online, its page plays the finished video.

- **The file is [OpenTimelineIO](https://opentimelineio.readthedocs.io)**, the open format editors exchange cuts in (`video.ts`). Its clips are the cut, written from the edit each time it's set.
  What the format has no words for is under `metadata.studio`: `edit`, the edit's folder from the file, `versions`, each a `name` and a `note` that says why it was made, and `current`, when that isn't the newest finished one. A version set by hand has its `setting`, and `"finished": false` until a video is made of it. Another editor opens the cut and its
  sound, but not the camera moves, which are in the edit's script. It names footage by its take, so the editor asks where that is.
- **What can be set by hand** is in `dials.json`, beside the edit's `index.html`, by name. A stretch of time is `{ label, at, for, from, until }` in seconds, and a number is `{ label, value, min, max, step, unit }`. A number also has a `group`, what it sets: `Shots`, `Moves` or `Sounds`. `about` says what turning it does, on hover. The
  edit's script reads `dials.pull.at`, `dials.pull.for` and `dials.length`, and an attribute takes a number by name: `data-duration="{length}"`. It can be a sum, such as `{end-start}`. Name each for what someone sees happen, not for the technique.
- **Each part of the page is for one thing.** The header says which **version** it is, and its name opens the list of them all, since the timeline has the bottom of the page. The newest plays from its script, to set and change. An older one plays as it was finished, on the computer that has its cut. The timeline along the bottom is *when*: a kind of thing on
  the left, and each thing's own name on it, worked out from the edit, so nothing is added to it by hand. The panel on the right is its **adjustments**: its dials, and only those. It's the platform's (`Adjustments` in `#studio/ui`), so a video is adjusted and saved the way a visual is. A new kind of thing in a video is a new row (`kinds.ts`), and a new way to
  set one is a dial.
- **What's set is only being tried until it's saved**, in the panel or on the timeline. It's kept in the tab, version by version, and the version has a dot. **Reset** goes back to how it's saved. **Save** puts it in the version that's showing. **Save as** the next version leaves that one alone, and the edit is set the new way from then on.
- **Saving makes no video.** A version saved by hand says **Not finished** and plays from its script. The finished one stays current, so nothing that shows the video changes, until `--final --add` finishes the newest under the name it has. `--status` says which are waiting. To finish an older one that was set by hand, open it and save it as the next version first.
- **There are three words for what's on the timeline, and the panel uses the same ones.** *Shots* are what you see. *Moves* are the camera moves and fades that can be retimed. *Sounds* are what you hear.
- **Name every shot and sound for what someone sees or hears:** `data-name="The brush"`, not its file or take. A shot whose whole length is a dial is called what the dial is, so it needs none. A dial that sets one sound's loudness has the sound's name.
- **Dials come from whoever makes the video,** and the panel says so.
- **A shot's end can be dragged** when its length is a dial, and it's called what the dial is. Any other shot is as long as the edit says.
- **A video cut from one recording** has `start` and `end`, where in it the video begins and ends: `data-from="empty+{start}" data-duration="{end-start}"`. Then no way of setting it runs past what was filmed.
- **A move inside a shot** is a stretch with `in`, the shot's id, and its times are from that shot's start: `data-view-over="{roof}"`. It goes where the shot goes. A sound does the same with `data-in`, or `data-through` and `data-past`.
- **Give a dial only the room it has.** `max` is what the footage allows, and `min` leaves time for the fades either side. Its first value is what the video is now, so turning a finished video into a live one changes nothing.
- **The file can be anywhere in the prototype**: `edit` may start with `../`. Two videos can't share a name, since that's what the finished one is called.
- **What someone thinks of it goes in the conversation.** `pnpm studio here` says which version they have open and the second it's at, so "this bit" is enough. Its gist becomes the next version's note.
- It plays small copies of the footage (`small.mp4`, beside each take's `clean.mp4`), made the first time. The finished video never uses them.

### Given the whole job

Someone may hand over a brief and ask to see only what's finished. Then nobody says yes between stages, and whoever makes it has to look for them:

1. **Settle what only they can** before starting, in one message: what's shown, anything that costs money, anything the brief contradicts. Then go on without asking.
2. **Write the set as a table**: each video, the one thing it says, and where it stays. Two videos that say the same thing, or one that needs two sentences, are found here for free.
3. **Make the rough cut of everything**, and look at every sheet. It costs minutes, and most of what's wrong shows in it. Fix, and make again only those (`--cut`).
4. **Make the full ones**, and look again at full size: letters, edges, the pointer, and what a close shot does to a soft picture.
5. **Check what can be measured**: each video's length against the brief, its size, that it's loud enough or silent, and that every sound lands where it should.
6. **Say what differs from the brief**, and which video you're least sure of.

A person still does these: posting, pressing what sends something from a live site, choosing music, and allowing what costs money. A page that would call a paid service while it's
filmed is answered in the take instead (`before`, with `page.route`), from what the service made once.

### The edit

An edit says what's in each shot and how long it lasts. When everything starts is worked out (`timeline.ts`), so a longer shot moves
all that follows it. A time that is written, such as `data-start`, is kept.

| On | Setting | What it is |
| --- | --- | --- |
| The root | `data-about` | What the video shows, in a sentence: its label on its version |
| | `data-still` | The second that stands for it (close to its end unless set) |
| | `data-type` | The visual type it's reviewed as, such as `reel` |
| | `data-loudness` | How loud the whole video is, in LUFS: about `-20` where sound matters, `-26` where it's only there |
| | `data-fps` | `60` for motion that needs it |
| A shot | `data-duration` | How long it lasts, in seconds |
| | `data-from` | The moment in its take it starts at, such as `tiles+0.5` |
| | `data-about`, `data-still` | What happens in it, and the second of it the storyboard draws |
| | `data-caption` | What the page says beside the video from here on. The storyboard shows it, and `--captions` prints them all with their times |
| | `data-enter`, `data-over` | How it takes over from the last shot, and for how long (0.8 seconds unless set) |
| | `data-view`, `data-view-to` | The part of the picture it shows, as `x y width` in the video's pixels, and where that ends up: a slow push in, or a draw back |
| | `data-view-over`, `data-view-ease` | The seconds of the shot it moves between, and `none` for a steady speed |
| | `data-sound` | Plays what its take recorded, at so many decibels (`0` as it was). `data-fade` softens where it begins and ends, in seconds |
| A picture as a shot | `<img class="clip shot">` | A still, from `prototype/` (its prototype's folder) or `work/` (its video's folder in the cutting room) |
| | `data-fit`, `data-size`, `data-ground` | `contain` to show it whole, how much of the frame it fills, and the color around it |
| An `<audio>` | `src` | A sound of the prototype's, or a take's: `assets/footage/<take>.wav`. `tap-{1-5}.wav` takes turns |
| | `data-in`, `data-at`, `data-through` | The shot it starts in, how far into it, and the shot it stops after. `data-past` is how many seconds later |
| | `data-on` | Plays on every moment its shots' takes marked with this name |
| | `data-from`, `data-duration`, `data-gain`, `data-fade-in`, `data-fade-out` | Where in the sound it starts, for how long, how loud in decibels, and its fades in seconds |
| A note | `data-in`, `data-at` | The shot it shows in, and how far into it (0.3 seconds unless set) |
| | `data-duration` | How long it shows: as long as it takes to type and read, unless set |

It's checked each time it's made. Each check is a mistake someone once had to point out: two shots that overlap or leave a gap, footage
shown twice, and a `grow` or `into` between two pictures of nearly the same size, which reads as a jump.

### How one shot becomes the next

Shots cut straight. A shot with `data-enter` starts before the one it follows ends, and the time they share is how long the
change takes. `cuts.js`, run by every edit as `film(timeline)`, draws four, one for each reason to join two shots:

| `data-enter` | When | Example |
| --- | --- | --- |
| `dissolve` | The same place, later | A version arrives where the last one was |
| `grow` | Going into something: it opens out of `data-box`, a part of the shot before | A link's picture opens into its page |
| `into` | Coming back out: the shot before shrinks onto `data-box`, a part of this one | A button shrinks into its color in the system |
| `push` | The next of several alike, side by side | One component, then the next |

Boxes are `x y width height` in the video's pixels. `data-focus` is the part of the moving shot that lands on the box, so the
same sign, button or picture is in the same place on both sides of the cut.

A request is a note on the picture, typed and sent: `<div data-say="ask" class="clip ask" …><p>Take the blue from the
tiles.</p></div>`, or `data-say="done"` for the yes at the end, with a tick for the arrow. `<br>` breaks a line where it should.

A card that isn't footage, such as a link as it's shared, is an element with `class="clip shot"` and `data-shot`, drawn in
the edit's own HTML.

An edit names the design system it's drawn in, `<html data-system="uads">`. The system has the look of its videos, the paper, ink and
note, in `assets/film/look.css`, beside its fonts. Each time a video is made, its edit is copied to the cutting room with that look, the
system's fonts and `cuts.js` in `assets/shared-copy/`, so the originals are what you edit.

### How it's put together

Chrome draws the edit, and `compositor.js` runs in that page. Each shot is a canvas: its footage is decoded in the page, and drawn once with its camera, pointer and view. A frame that's one
shot and nothing else is read straight back; only a frame with something over it, or on its way to the next shot, is taken as a picture of the page. ffmpeg encodes the frames as they come
(`node/compose.ts`) and mixes the sound. Nothing is encoded twice, and a 27-second video takes half a minute.

Before building something new here, see how others did it: [What Videos learns from](REFERENCES.md) says where to look for what.

### Made for the web

Videos are for sites and social posts: H.264 at 1080p, which every browser plays and every network asks for. 30 frames a
second, unless the edit's root has `data-fps="60"` for motion that needs it, at twice the frames to film.

### Full and web

Every finished video is two files, and only the first matters:

| | Full | Web |
| --- | --- | --- |
| What it is | The video, 1920 pixels wide (each shape's size is in `node/sizes.ts`). It can't be told from what was rendered, at under half the size | A copy made from the full one: 1600 pixels on its longer side, about a quarter of the weight |
| What uses it | Download, exports, posts, and the web copy | Every page that plays the video, here and published, so it starts at once on a phone |
| Where it is | `hosted-media/sources/videos/hero-v03.mp4`, and `hero-v03-dark.mp4` once it's been finished in dark. Downloaded only when it's asked for | `hosted-media/videos/hero.mp4`, with its still |
| If it's lost | It can't be made again exactly | `--web` makes it again |

`--final --add` makes both and uploads the full one before it's done, on any computer, a cloud agent's too. The version before it leaves the cloud once its full one is on this computer. `--status` says when a current version's full one isn't in the cloud, and `--web`, on the computer that has it, puts it there.

### Exporting a video

Download on a video's page hands over the full version, from any computer. A video whose versions are a visual is exported from its version, as any visual is: Download, or Save to Media. There, `exports.ts` offers a video or a still, at full size or for the web
([Full and web](#full-and-web)), in light and dark. The prototype's Media page has a row for each video, with its full version, web copy, still and footage (`build.ts`), and says when a video has been finished again since one was saved.

- It works from the full version that was approved, named in `rounds.json`, and downloads it if it isn't here. Nothing is filmed again to export it.
- The full version is kept already, so save an export to the cloud only for another size or type.
- Dark is filmed the first time it's asked for, in about five minutes, and can be watched in the dialog before it's saved. `--final --as v03 --dark` does the same.
- Once the script has moved on, an older version's missing full one can't be filmed again as it was, so the dialog asks for a new final cut.

### Where files go

| What | Where | Kept |
| --- | --- | --- |
| Takes and edits | `_film/`, in the prototype | In Git, as they're text |
| The video, and how its edit is set | `<name>.otio` in the prototype, and `dials.json` beside the edit | In Git |
| Footage, and the edits as assembled | The [cutting room](../cutting-room/README.md), at `<prototype>/films/<video>/` | Until `--clear`, since it can be filmed again (about 250 MB for a 27-second video in two shapes) |
| Full versions and storyboards | There too, in `renders/` | On the computer that made them |
| The current version's full one | `hosted-media/sources/videos/<name>-<version>.mp4`, in the prototype | Online, and downloaded when it's asked for ([Full and web](#full-and-web)) |
| A copy of the footage, for other computers | `hosted-media/sources/films/<video>/`, in the prototype | Online, until `--clear` ([Working from another computer](#working-from-another-computer)) |
| Its web copy | `hosted-media/videos/<name>.mp4`, in the prototype | Online, in [Media](../../platform/modules/media/README.md) |
| Earlier versions | Their full ones, in `renders/` | On the computer that made them, or finished the next one. A visual's are in `hosted-media/videos/` there, and everywhere else each shows its still and its note ([Earlier versions](../../platform/modules/visuals/README.md#earlier-versions)) |

With Cutting room off, the footage and the full versions go to `node_modules/.cache/studio-film/`, so save what you want to keep with `--to`.

`--as v02 --to visuals-v02` puts a round in `hosted-media/videos/` under a name of your own, for a view you've written: a cut, or a storyboard with its pictures inside. With
[Media](../../platform/modules/media/README.md) on, the dev server uploads what's there, so everyone has it and the published studio plays it.
The library, `@module/film`, has what draws them: `Video` (silent, looping, still for anyone who asked for less motion, with the
player's controls on hover) and `Storyboard` (every shot on one sheet, each opening large). Both take the file's address and the size to
lay it out at.

### Working from another computer

With [Media](../../platform/modules/media/README.md#sources) on, `--rough` and `--final` leave a copy of the light footage they used in the prototype, and the running studio uploads it. Commit `media.json` with the scripts. On another computer, or for a cloud agent:

- **Opening the video** downloads its footage, shows the finished version meanwhile, and then plays it from its script. A take that was filmed again elsewhere since replaces the older one here.
- **Making it** downloads each take that was filmed from the same script, and films only the rest.
- Nobody else downloads it. If it can't be reached, the takes are filmed as before.

Dark footage, and a file over 100 MB, stay on the computer that made them.

A finished version's full one comes along too, so a video finished by a cloud agent can be downloaded, exported and worked on from any computer. Once a newer version replaces it, it's only on the computer that finished that one: if that was a cloud agent's, which is temporary, it can't be made current again later.

When a round of videos is done, close it the same way each time:

1. **Take the captions from the edit**, with `--captions`, for the page that plays it, and the files from Download or its exports.
2. **Keep every cut in the cutting room.** Never delete an earlier version's file: it's the only copy.
3. **Clear the footage** with `--clear` on each video, which takes it out of the cloud too. It can be filmed again from its takes. The sheets go with it; the full versions and each round's storyboard stay.
4. **Learn from it.** Read back the note on every version, and everything done by hand or twice. What a script can catch becomes a check in `timeline.ts`,
   with a test; what a command can do becomes part of it; what takes judgment goes under [What we've learned](#what-weve-learned), or in the Reel type if it's about composing. Change what's there before adding to it.

## What we've learned

- **Film a moving canvas on a large page.** A canvas moves by whole page pixels, which shimmers once it's scaled to the video. Three times the `viewport` and the zoom,
  at a `density` of 1, makes its steps too small to see.
- **Hold the camera still.** Automatic zooms went to tiny icons and made the page look as if it were changing, so `still` is the
  default. For a bigger interface, video a smaller `viewport` at a higher `density`.
- **One video, one thing.** Write what each video says as one sentence, before its shots, and leave out what doesn't help say it. A video that shows everything a project does shows none of it.
- **Stay in one place.** Someone watching keeps a map of where they are, and a cut to the far end of a page, or to another version of it, loses them. Change one thing (the light, the weather, a style) while
  the view stays, or go there in one unbroken move.
- **Open a set on the finished thing,** at its best and without a cut. How it was made comes after.
- **Open boldly, and get to the reveal within two seconds.** Someone scrolling past gives it no longer. Move fast at the start and spend the time settling, with one still point for the eye to
  hold. A sweep past things nobody has time to look at loses them as surely as a slow start.
- **Film one move once in each state, and fade between them.** A page may skip its own fade while it moves. Takes of the same steady drift, each begun where the video has got to, line up exactly.
- **Pick one light for a set, daylight unless it says otherwise,** and change it only in the video about the light. Each video is watched after another one.
- **A picture that explains arrives over what it explains.** A template cut to by itself looked like a mistake. Faded in over the house drawn on it, in the same place, it needed no words.
- **Show the layers someone already laid out.** A canvas that takes a thing apart, with its labels, says it better than its pictures one after another. Its camera can be moved in a take.
- **Cut on the same thing in the same place.** A house's lit windows alone, then the street around them: nothing moved, so it reads as one picture. Line the two up in numbers
  (`data-view`), not by eye.
- **What a page does by itself makes the best sound.** Record it (`sound`), and lay a sound by hand only where the page has none. Silence what comes and goes, such as music, in the take.
- **Zoom only as far as the picture goes.** A 512-pixel picture fills a third of the frame before it's soft. Raise a take's `density` for a shot that goes in close.
- **Film a phone for a tall video.** A desktop page cropped to 9:16 can't be read. 432 × 768 at density 2.5 with `touch` works.
- **Bring a canvas in off camera.** Zoomed far out it shows names in place of pages, so zoom in and `skip` 20 seconds first.
- **Film the page at its own density.** At half of it the 3D tile in Rua dos Azulejos wasn't drawn at all. A rough cut takes smaller
  pictures of the same page instead.
- **Agree on the storyboard.** A wrong shot costs seconds there and minutes after.
- **Find a control by the end of its name.** An icon's name can come before the words, so match `/Turn on sound$/`.
- **The studio can be worked on while it videos.** A page being filmed isn't told that a file changed. It could still open on a half-made change, so save what a take shows before starting.
- **White pages vanish on a light ground.** Give the window a hairline.
- **One problem, from what's seen to what's asked to what changed.** Open on the problem as it looks, say it in plain words
  anyone would use, then show the change. End on a moment that answers the opening, such as the same link with its new picture.
- **Every cut says why.** Go into something through the thing clicked, and come back out through the same thing.
- **Never cut between two views of the same thing at nearly the same size.** It looks like a mistake. Film one take, and let the camera draw back (`look`, then `wide`).
- **A shot has to follow from the request before it.** A storyboard whose pictures were each fine told a story nobody could follow, since what was asked for didn't lead to
  what came next. Read the requests and results aloud as one sentence: "You ask for the scene in layers, so it opens into layers."
- **Say plain things in a note.** The time of day ("at dusk"), not what it looks like ("when the lamps come on"), and nothing that's only there to be charming.
- **End as soon as it's over.** The click back to the start is the ending; what happened after it was cut.
- **Film from the product's own state, in dark too.** Colors a take sets itself need their dark values, as do the edit's own cards.
- **Hide by size as well as by words.** What's around a button can say the same as the button, and hiding it hid a whole street.
- **End at rest.** Stop whatever a page would do next, such as controls that arrive when an animation ends.
- **Give a request time to be read.** Typing takes 0.028 seconds a letter; hold it a second and a half after.
- **Stop a click where it leads, then cut.** Swallow the click in the take (`addEventListener('click', …, true)`) and cut to
  where it goes, so a page loading or a transition's empty frames are never filmed.
- **Change a system on the page, not in its files.** A video that shows a theme changing sets its variables in the take;
  say so in the video's notes, since the product does it another way.

## Limits

- A take finds things by their names, so a page whose words change can stop an older video's take. Its storyboard says which step.
- Scrolling the browser animates itself (smooth scrolling, snapping to a place) keeps Chrome's own time. If a page snaps
  back under `scroll`, use `drag`.
- Only Web Audio is recorded. What an `<audio>` or `<video>` element plays by itself isn't.
- A page's sound context lasts 120 seconds, off camera included, unless a take's `sound.seconds` says otherwise.
- The edits load GSAP from a CDN the first time, then keep it in `node_modules/.cache/studio-film/`.

The code adapted from scriptcam, and its license, are in [THIRD_PARTY.md](THIRD_PARTY.md).
