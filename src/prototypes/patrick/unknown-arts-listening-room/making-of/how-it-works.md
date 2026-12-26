---
studioId: 5mgn9899v7vy4a2c
title: How It Works
---

A technical guide to the Listening Room, for whoever changes it: how it is put together, the rules it keeps, and how to add to it. The thinking behind the structure is in [System Design](./system-design.md), and the story in [About the Room](./about-the-room.md).

## Where things are

The code is in two halves, and each can change without the other.

- **The room** is the place and everything in it: the painting, the player, the projector, the shelf, the mixing board. It can hang, play, light and mix any record, and it names none of them.
- **A record** is one folder. It holds the song, its instruments, its film, its sleeve, its words, what it does to the room, and how each of those was made.

What passes between them is one short agreement, `_records/record.ts`. A record that fills it in works everywhere in the room, with no other change. A new light, or something new for an instrument to hold up, is added to the room, and then any record can use it.

| Where | What is there |
| --- | --- |
| `_records/` | The records, the agreement, and the order they hang in |
| `_components/Gallery.tsx` | The room: it draws every frame and holds what is happening |
| `_components/` | What you press and read: the shelf, the mixing board, the insert, the strip of controls |
| `_lib/galleryShader.ts` | The picture: the painting, and all the light, water, rain and smoke on it |
| `_lib/turntable.ts`, `parts.ts` | The sound: a record playing, and its instruments when the mix is open |
| `_lib/automation.ts`, `reactions.ts` | What each instrument is doing at this moment, and what the room does about it |
| `_lib/titles.ts` | The film's title, The End and the billing, drawn over the film |
| `_making/` | The scripts that make a record's song, film and sleeve from its `making.py` |

The early directions have code and media of their own, and share little with the room.

## Rules the room keeps

- **The faders are the only thing that changes the room during a song.** They move with the arrangement, slowly, and never with the beat. A record that has a `place` also changes the building, but only as it begins and ends (`_lib/place.ts`). Two things happen outside while a song plays, and neither is a fader's: in *Child's Play* the day goes down, and in *Noir* two cars go by, and once a parked one lights up someone standing outside.
- **Nothing solid moves.** Water, cloth, smoke, leaves and light do. A place's `parts` picture says which is which, so that a frame or a railing never bends with what is behind it.
- **While a record plays, only the music is heard.** The museum hall is for the time between records.
- **The painting never bends.** Light, shadow, water and smoke move over it.
- **The edge of the picture is never seen.** Past the painting, the room falls out of focus.
- **Nothing is generated while someone listens.** Models are used only in the making.
- **It works without motion, and without sight of the room.** With reduced motion things change without moving, and each record says in words what its room looks like.

## Adding a record

A record is made in seven steps: song, film, sleeve, room, shelf, credits, stream. `_records/README.md` has each one, with the commands. Everything but the credits and one line in `_records/index.ts` stays inside the record's folder.

The song has to begin from its **original stems**, which are not in the studio. They are in Patrick's own folder of songs. Keep a backup of it: the records can be made again from those files, and from nothing else.

## Where the media lives

Large files are in `hosted-media/` folders. Git holds only a list of them, and the files are in the studio's private cloud storage. `pnpm media push` and `pull` move them.

| Folder | What it is |
| --- | --- |
| `_records/<record>/hosted-media/` | One record's song, instruments, film and sleeve |
| `hosted-media/gallery/shown/` | The pictures of the room, as light copies |
| `_records/<record>/place/` | The pictures of the place a record takes the room to, if it has one. They are small enough to be in Git |
| `hosted-media/gallery/` | Those pictures as the model painted them |
| `hosted-media/found/` | The museum hall, and film for the early directions |
| `hosted-media/breakdown/` | Pictures for the Visual Breakdown |
| `hosted-media/board/`, `rooms/`, `excerpts/`, `stems/` | What the early directions play and show |

Songs, films and instruments are marked `streamed` in their folder's `media.json` (`pnpm media stream <path>`). A build neither downloads nor carries them: importing one gives an address under `/hosted/`, and the site's worker reads the file from private storage as it plays. It answers only for files the published pages use. On a computer that doesn't have one, the dev server downloads it the first time it's played.

To take a song down, remove its record and publish. It stops playing on the live site at once, and its stored copy is cleared by the weekly cleanup once nothing uses it. A browser that has played it may keep its copy for a day.

## What loads, and when

| Moment | What is downloaded |
| --- | --- |
| The room opens | The room by day and by night, and the nearest sleeves: under 1 MB |
| The first press | The museum hall |
| You rest on a sleeve, or press it | The place that record goes to: 200 to 400 KB |
| A record goes on | Its song and its film, streamed as they play |
| The mix is opened | That record's instruments |

The rule behind it: nothing is downloaded before the moment that needs it. Opening the room costs the same however many records there are.

## Limits to know

The room is built for about twenty records. Past that, the wall needs a way to browse, the page should fetch a record's details only when it's chosen, and the shelf should draw only the records near the ones in view. [System Design](./system-design.md) has the reasoning.
