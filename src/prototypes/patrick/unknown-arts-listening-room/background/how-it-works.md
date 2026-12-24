---
studioId: 5mgn9899v7vy4a2c
title: Picking This Up Again
---

Where the Listening Room was left on December 24, 2026, and what to know before changing it.

## Where it stands

The room, three records, their films, the mixing board and the insert are finished enough to share. The seven pages in Early Directions are kept as they were.

Still open:

- **Try it on a real iPhone.** It has only been checked at that size in Chrome on a Mac.
- **Read the insert's letter.** It is written in Patrick's voice, and Patrick hasn't signed it off yet.
- **One lyric.** "In each others arms" may want an apostrophe: "each other's".
- **Many records.** The wall holds a longer row, but there is no quick way to jump along one yet.
- **See further round the room.** The camera stops where the painting does. Going further means painting more of it.

## Where the media lives

Everything large is in `hosted-media/`: about 163 MB, kept in the studio's private cloud storage and not in Git. A fresh copy of the studio downloads it by itself.

| Folder | What it is | Used by |
| --- | --- | --- |
| `gallery/shown/` | The three pictures of the room, as light WebP copies | Listening Room |
| `gallery/`, `covers/` | Every picture the model painted, as it came | Kept for reference, and the Visual Breakdown |
| `covers/fronts/` | The sleeves, trimmed | Listening Room |
| `records/`, `films/`, `parts/` | Each song's mix, its film, and its instruments one by one | Listening Room |
| `found/` | The museum hall, and film for the early pages | Listening Room, Early Directions |
| `breakdown/` | Pictures for the canvas | Visual Breakdown |
| `board/`, `rooms/`, `excerpts/`, `stems/` | What the early pages play and show | Early Directions |

**The songs' original stems are not here.** They are in Patrick's own Songs folder, one folder for each song. Keep a backup: the records can be made again from them, and from nothing else.

## What loads when

| Moment | What it downloads |
| --- | --- |
| Opening the room | Day, night and the sleeves: about 0.7 MB |
| First press | The museum hall, 2.3 MB |
| Records go up on the wall | The noir room, 0.15 MB |
| A record goes on | Its song and film, streamed as they play: 5 to 6 MB and 9 to 24 MB |
| Mix is opened | That record's five instruments, 14 to 18 MB |

Keep it this way: nothing should download before the moment that needs it.

## Adding a record

1. Paint its sleeve with `_functions/paint-cover.ts` (a paid call), and trim it into `covers/fronts/`.
2. Add its stems to `SONGS` in `_making/songs.py` and run it. It writes the mix and the instruments.
3. Add its shots to `_making/films.py` and run that. Keep the film under 25 MB, the most the published site can serve as one file.
4. Add it to `_data/records.ts`, and list its footage in [Sources and Credits](./sources-and-credits.md).

Both scripts were checked on the day they were saved: they rebuild all three records and films exactly.

## When there are many more records

Each record adds 28 to 48 MB, and every build of the studio downloads all of it. Past ten or so, move the songs and films to the studio's public media address (`pnpm media release`), which streams large files well and isn't held to 25 MB. The room would read their addresses from there instead of carrying the files in the build.
