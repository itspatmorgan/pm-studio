---
studioId: 5mgn9899v7vy4a2c
title: How It Works
---

A technical guide to the Listening Room, for whoever changes it: how it is put together, the rules it keeps, and how to add to it. The story and the ideas behind it are in the [Overview](../overview.md).

## The room and its records

There are two halves, and each can change without the other.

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

- **The faders are the only thing that changes the room during a song.** They move with the arrangement, slowly, and never with the beat.
- **While a record plays, only the music is heard.** The museum hall is for the time between records.
- **The painting never bends.** Light, shadow, water and smoke move over it.
- **The edge of the picture is never seen.** Past the painting, the room falls out of focus.
- **Nothing is generated while someone listens.** Models are used only in the making.
- **It works without motion, and without sight of the room.** With reduced motion things change without moving, and each record says in words what its room looks like.

## Adding a record

A record is made in seven steps: song, film, sleeve, room, shelf, credits, release. `_records/README.md` has each one, with the commands. Everything but the credits and one line in `_records/index.ts` stays inside the record's folder.

The song has to begin from its **original stems**, which are not in the studio. They are in Patrick's own folder of songs. Keep a backup of it: the records can be made again from those files, and from nothing else.

## Where the media lives

Large files are in `hosted-media/` folders. Git holds only a list of them, and the files are in the studio's private cloud storage. `pnpm media push` and `pull` move them.

| Folder | What it is |
| --- | --- |
| `_records/<record>/hosted-media/` | One record's song, instruments, film and sleeve |
| `hosted-media/gallery/shown/` | The pictures of the room, as light copies |
| `hosted-media/gallery/` | Those pictures as the model painted them |
| `hosted-media/found/` | The museum hall, and film for the early directions |
| `hosted-media/breakdown/` | Pictures for the Visual Breakdown |
| `hosted-media/board/`, `rooms/`, `excerpts/`, `stems/` | What the early directions play and show |

Songs, films and instruments are the heavy part, about 25 to 45 MB a record. Releasing them with `pnpm media release <file> --serve` puts them at the studio's public media address, and the site plays them from there. A build then carries only the record's sleeve. A file that hasn't been released is carried in the build instead, and must be under 25 MB.

## What loads, and when

| Moment | What is downloaded |
| --- | --- |
| The room opens | The room by day and by night, and the nearest sleeves: under 1 MB |
| The first press | The museum hall |
| The records go up | The room as a film noir |
| A record goes on | Its song and its film, streamed as they play |
| The mix is opened | That record's instruments |

The rule behind it: nothing is downloaded before the moment that needs it. Opening the room costs the same however many records there are.

## How it grows

What doesn't change with the number of records: how quickly the room opens, what one record costs to play, and, once songs and films are released, how long a build takes. Storage is a matter of cents a month even for hundreds.

What does change, and what suits each size:

| | Up to about 20 | About 100 | About 200 |
| --- | --- | --- | --- |
| **Finding a record** | One row on the wall, a few in view at a time | Too long to slide along. Records in crates, by album or mood, with one crate on the wall | Crates, and a search |
| **Code sent to the browser** | Every record's file, about 2 KB each | A short list of titles and sleeves first, and the rest of a record when it's chosen | The same |
| **What the wall keeps ready** | Every record | Only those near the ones in view | The same |
| **Looks for the room** | A few, shared | Families of looks, each loaded when it's needed | The same |
| **Making a record** | Its film is cut by hand | The film is the slowest part: a shared library of cleared footage, with each shot described | The same, with a first cut suggested for Patrick to finish |
| **Files on a computer** | Every file, under 1 GB | Only the records being worked on | The same |

One folder for each record is what keeps that road open. The list and the rest can be split, records can be grouped, and files can move, without opening the room or any other record.
