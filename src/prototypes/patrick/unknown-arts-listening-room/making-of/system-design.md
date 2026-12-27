---
studioId: hds99mff8kerttnx
title: System Design
---

How the Listening Room is designed as a system: what its parts are, how they fit together, how it handles heavy media, and how far it can grow. It's for anyone curious about the thinking behind it. No code needed.

The hard part of this project was never one record. It was making a room where the next record is easy to add, feels as made for the place as the first, and doesn't slow anything down.

## Two halves and an agreement

The work splits in two. The **room** is a framework. A **record** is a bundle that plugs into it. Neither knows the inside of the other.

```mermaid
flowchart LR
  accTitle: A record, the agreement and the room
  accDescr: A record holds a song, instruments, film, sleeve, words and credits. It fills in one agreement, which the room reads to hang, play, light, project and mix it.
  subgraph record [A record: one folder]
    song[Song and its instruments]
    film[Film, cut to the song]
    sleeve[Sleeve, front and back]
    made[How each was made]
  end
  subgraph room [The room]
    shelf[Shelf]
    player[Player]
    light[Light and weather]
    projector[Projector]
    mixer[Mixing board]
  end
  record --> agreement{{The agreement}} --> room
```

- **The room** can hang, play, light, project and mix any record. Its code names none of them.
- **A record** holds everything that is its own: the music, the film, the artwork, the words, the credits, and the recipe each was made with.
- **The agreement** is one short file listing what a record has to tell the room. A record that fills it in works everywhere at once.

So a record can be added, changed or taken away without touching the room, and the room can get better for every record together.

## A record is a score for the room

The room offers a menu: lights to choose from, things in the room an instrument can hold up, and styles of lettering. A record picks from the menu, the way a score is written for the instruments an orchestra has.

This is the agreement for two very different records:

| | *Ocean of Memories* | *Noir* |
| --- | --- | --- |
| **Light** | The room under water | A wet night, through blinds |
| **Piano or keys** | The candles | The candles |
| **Guitar or horns** | The film | The neon |
| **Strings or bells** | The light on the water | The rain |
| **Bass** | The deep | The film |
| **Percussion or drums** | The current | The street |

If a song needs something that isn't on the menu, it's added to the room, not to the record. Every later record can then use it, so the menu grows with the collection.

## One cause for every change

An early version of the room brightened and dimmed by itself, which made it hard to tell what your own hand was doing. The rule since then is that only the faders change the room during a song.

The building is the one exception, and it keeps to the film's own marks. It starts to change as the needle comes down, and the change is over as the picture opens. At The End it all goes back. How it changes belongs to the record.

In *Ocean of Memories* the tide comes in with the needle, the walls turn to stone while the title is up, and the last of them is over as the picture opens. They turn back at The End, and the tide goes out under the credits. In between, the faders have the new place just as they had the old one: the current moves the sea outside, and the deep is how far out you can see.

In *Noir* a car goes by outside, and wherever its headlights sweep through the blinds, the room is a detective's office. The shader works out each stripe from where the car is and where the windows are, so they slide and lean as they would. The neon catches last, burns for a while, goes out and comes back. Once more a car goes by, with the horns. Twice, the film goes dark, a parked car's lights flicker on, and for one beat of the song the shadow of someone standing in them is on the wall: a woman, and half a minute later a man in a hat, much closer. It is long enough to see and too short to be sure. They never move. The lights and the neon go out together, and when the neon comes back there is nobody. They are the two at the end of the film, and their outlines are cut from it (`_records/noir/people.py`), because a figure drawn in code never passed for a person. In *Child's Play* the sun flares as it does at the start of a home movie, and burns the walls away to a pier. There the day also goes down over the song, which no fader does. It's slow, it goes one way, and it follows the film: the lights over the water come on with the film's fairground, and the fireworks go up with the film's.

```mermaid
flowchart LR
  accTitle: How a fader changes the sound and the room
  accDescr: The song's arrangement or your hand moves a fader. The fader sets how loud its instrument is and how strongly the part of the room it holds up is seen.
  song[The arrangement] --> fader[A fader]
  hand[Your hand] --> fader
  fader --> sound[Its instrument, louder or softer]
  fader --> place[Its part of the room, brighter or darker]
```

The song moves the faders slowly, following the arrangement and never the beat. Take hold of one and it's yours. Sound and light can't disagree, because both come from the same place.

## Handling the media

Everything here is heavy: a song, its separate instruments and a film come to about 25 to 45 MB for each record. Three decisions keep that from being felt.

```mermaid
flowchart TB
  accTitle: Where media is kept and how it reaches a listener
  accDescr: Scripts turn original stems, footage and artwork into a record's files, which are kept in private storage. As someone plays a record, the site reads the part they need from storage, if the file is on its list, and passes it on.
  stems[Original stems, footage and artwork] -->|scripts| files[A record's files]
  files --> store[(Private storage)]
  store -->|only what is on the site's list| site[The site]
  site -->|only the part being played| listener[Someone listening]
```

**Nothing loads before the moment that needs it.**

| Moment | What is downloaded |
| --- | --- |
| The room opens | The room and the nearest sleeves, under 1 MB |
| A record goes on | Its song and film, streamed as they play |
| The mix opens | That record's instruments |

**The site doesn't carry the songs and films.** It carries a list of them, and reads them from private storage as they are played. The site takes about as long to build with a hundred records as with one, and a song can be replaced or taken down at any time. The list is also a guard: anything in storage that isn't on it, such as a draft, can't be reached.

**Everything can be made again.** Each record keeps its own recipe: which stems make each instrument, which shots make the film, what the sleeve was asked to be. Scripts turn the recipe into the finished files, so nothing depends on remembering how it was done.

## How far it can grow

The first question was what gets worse as records are added. Opening the room, playing a record and building the site don't. Storage doesn't matter much either: two hundred records would cost cents a month. These do:

| | About 20 records | About 100 | About 200 |
| --- | --- | --- | --- |
| **Finding one** | A row on the wall that slides | Crates, by album or mood | Crates, and search |
| **What the page knows** | Every record in full | A light catalogue, with a record's details fetched when it's chosen | The same |
| **What the wall draws** | Every sleeve's place | Only those near the ones in view | The same |
| **Looks for the room** | A few, shared | Families of looks, fetched when needed | The same |
| **Making the films** | Cut by hand | A library of cleared footage, with every shot described | The same, with a rough cut to start from |

The room is built for the first column. The others are worked out, not built, because building for two hundred records before there are twenty would cost time and buy nothing. What matters is that they stay possible. One folder for each record means the catalogue can be split, the wall can change and the files can move, and no record has to be remade.

The real limit isn't technical. It's making a film worthy of each song.

## What was traded away

| Choice | What it gives | What it costs |
| --- | --- | --- |
| A painted room with light drawn over it, not a 3D model | Photographic beauty, and a page that opens in a moment | You can look around, but not walk around |
| A shared menu of lights and effects | Records feel like they belong to one place, and each is quicker to make | A record can't do something entirely its own until the room learns it |
| Files read from private storage as they play | Small builds, and control over every song | The site does a little work each time someone listens |
| Everything made ahead of time, nothing generated live | Every visit is as good as the last, and costs nothing in models | The room can't invent something new for you |

## More about it

- [About the Room](./about-the-room.md): the story, and what I learned
- [Visual Breakdown](./visual-breakdown.excalidraw): how the picture is built up, layer by layer
- [How It Works](./how-it-works.md): the technical guide, for changing it or adding a record
