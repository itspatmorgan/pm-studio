# Records

A record is one folder here, and the folder is everything there is to it: its music, its film, its sleeve, its words, how it was made, and what it does to the room. The room is the other half. It knows how to hang, play, light and mix any record, and names none of them.

`record.ts` in this folder is the agreement between the two. A record that fills it in works everywhere: on the wall, on the player, on the projector, in the mix and in the credits.

## What is in a record's folder

| File | What it is | Made by |
| --- | --- | --- |
| `record.ts` | The record, as the room reads it | You |
| `making.py` | How its song, film and sleeve are made: which stems, which shots, which picture | You |
| `measured.json` | How much of each instrument there is through the song | `song.py` |
| `hosted-media/mix.m4a` | The song | `song.py` |
| `hosted-media/parts/` | Its instruments, one file for each fader | `song.py` |
| `hosted-media/film.mp4` | Its film | `film.py` |
| `hosted-media/sleeve-painted.jpg`, `sleeve.jpg` | Its sleeve, as the model painted it and trimmed to the card. One retouched after that is `sleeve.jpg` in the record's own folder: the second paintings of *Noir* and *Child's Play*, and *Ocean of Memories* with its worn ring faded | `sleeve.py` |
| `back.webp` | A picture for the back of its sleeve, if it has one, with its left three fifths dark, and room for the instruments in its upper or lower half on a phone (`back.open`). The words and instruments are printed over it (`back.painted` in `record.ts`) | You |
| `title.webp` | Its title cut out of the front, so both sides are in one hand (`back.title`) | You |
| `words.ts` | Its poem, if it has one | You |
| `place/` | Where it takes the room, if it takes it anywhere: the place itself (`there`), `parts`, which says what is what in it, and whatever the way of getting there needs (`Place` in `record.ts`) | You |

Nothing in one record's folder is used by another record.

## Adding a record

The quickest start is the record most like it: copy its `record.ts` and `making.py` into a new folder, named in lower case with dashes. The commands run from the prototype's folder.

1. **Song.** Export the stems, with the reverb and delay returns as files of their own. In `SONG`, sort them into five instruments. Then `python3 _making/song.py <record> <folder of songs>`.
2. **Film.** In `FILM`, name the footage and list the shots in bars. Then `python3 _making/film.py <record> <work folder>`. Use only footage in the public domain, and read the licence on the item's own page.
3. **Sleeve.** In `SLEEVE`, describe the picture. `python3 _making/sleeve.py <record> paint` is a paid request, so ask Patrick first. Run it again without `paint` to trim it.
4. **Room.** In `record.ts`, choose its `light`, what each instrument `holds` up, and the `lettering` of its film. Give it its colours, its title and end times, and its notes.
5. **Shelf.** Add it to `index.ts`. That is the only line outside its folder that the room needs.
6. **Credits.** List its footage in `making-of/sources-and-credits.md`.
7. **Stream.** `pnpm media stream _records/<record>/hosted-media/<file>` for `mix.m4a`, `film.mp4` and `parts`, by their full path from the studio's folder. The site then plays them from private storage instead of carrying them.

To check it, play it to the end, pull each fader down in turn, skip along it, and read the back of its sleeve.

## What `making.py` says

**SONG**

| | |
| --- | --- |
| `stems` | The start of every stem's path, from the folder of songs |
| `parts` | The stems in each instrument, by the names used in `record.ts` |
| `returns` | The reverb and delay returns, shared out among the instruments that fed them |
| `rings` | For stems that stop while the last notes still ring: how long the reverb takes to die away, in low and in high notes, and how many seconds to add. `None` if they end by themselves |
| `finish` | An ffmpeg filter for the mix, or `None` to leave it as exported, 1 dB down |

**FILM**

| | |
| --- | --- |
| `unit` | Seconds in a bar, or in however many bars the shots are counted in |
| `seconds` | How long the film is |
| `fades` | Frames it fades in over, then when it fades out and for how long, in seconds |
| `crop`, `quality` | The part of a 640 by 480 picture to keep, and ffmpeg's `crf` |
| `films` | The footage, each with its path at archive.org, its `look`, and `repeats`: 1 for an ordinary transfer, 2 for one shot at 18 frames a second, 0 for true 24. `from` and `for` fetch only a stretch of a long film |
| `shots` | Which footage, where the shot starts in it, how many units it lasts, and its speed |

**SLEEVE**

| | |
| --- | --- |
| `picture` | What is on it. What every sleeve shares, such as the worn card, is in `_functions/paint-cover.ts` |
| `trim` | How much of the painted picture to keep, and where to start from the left and the top |

## When a record needs something new

`light`, `holds` and `lettering` are lists of what the room can do. A record picks from them. If none of them suits, the new light or the new thing for an instrument to hold belongs to the room: add it there, for any record to use, and add its name to `record.ts`.

| New | Where |
| --- | --- |
| A light | `_lib/galleryShader.ts` and `_components/Gallery.tsx` |
| Something an instrument holds up | `_lib/reactions.ts`, and the shader |
| Lettering | `_lib/titles.ts` |
