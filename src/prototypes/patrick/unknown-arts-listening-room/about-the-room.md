---
studioId: gt5ysj4dwhgde03q
title: About the Room
---

The Unknown Arts Listening Room is a place to hear my music. This page is what it is, where it came from and what I learned making it.

You're in a quiet room with a record player on the wall. Put a record on, and the room changes around it.

![The Listening Room](./listening-room.tsx)

## What you can do

- **Pick a record.** Each one brings its own light, its own film and its own version of the room.
- **Open the mix.** Every instrument has a fader, and every fader holds up something in the room. Turn down the piano in *Ocean of Memories* and the candles go down with it.
- **Touch things.** Look around, step up to the film, put out the candles, or turn a sleeve over to see how that record was made.
- **Read the insert.** The notebook on the table has a note from me, and what the whole room is made of.

You're the conductor, and the room is part of the orchestra.

## Where the idea came from

It started with one song, *Ocean of Memories*, and a radio to play it on. The radio worked, but it was a bit of a downer. There was nothing to do but turn it on.

So I tried to make the song itself into a world: a flooded room, a house that moves through the years, an old film running through three cities, then a storyboard for an immersive music video. The old footage moved me the most. But everything was still floating in a black void.

The question that changed it was: *if I did an art exhibit of my music, how would I do it?* That gave the music a wall, a player and a projector, and then a room around them. A Dieter Rams wall stereo for Braun set the tone.

Once there was a room, it no longer had to be about one song. The room became the work, and the songs became records you play in it. All the attempts are in [Early Directions](./early-directions/radio.tsx).

## How it was made

| Part | Where it comes from |
| --- | --- |
| Music | Mine. The mixer plays the real stems |
| Room and sleeves | Painted by Nano Banana, one request at a time |
| Films | Cut to each song from public domain footage, with a title and end credits in the lettering of its sleeve |
| Light, water, rain, smoke and shadows | Drawn live in code, over the painting |
| Sound of the room | A public domain recording of a museum hall in Vienna, played through the same reverb as the records |

**The room is a painting.** Nano Banana made one wall, then a wider view, then changed it a request at a time: rugs in, a lamp out, candles in, then oak, wool and beanbags. It also relit the finished room at night and as a film noir. The camera never leaves its spot, so the versions can fade into each other.

**The light is code.** The model gives the room its texture. Everything that has to move, or answer you, is drawn on top.

The [Visual Breakdown](./visual-breakdown.excalidraw) takes it apart layer by layer.

## What I learned

- **Let one thing cause the change.** The room once brightened and dimmed by itself, which made it hard to tell what your own hand was doing. Now only the faders change it during a song.
- **Take sounds away.** I tried extra room sounds and a needle drop. They got in the way, so once a record is on you hear only the music.
- **Don't bend the picture.** Cushions that squashed when touched broke the spell. Light, shadow and water can move, but the painting stays still.
- **The small moments matter.** A record that didn't quite reach the player was enough to remind you it was a web page.

## Tech stack

- **App:** React and TypeScript, inside Design Studio
- **Picture:** one WebGL shader, with no 3D engine
- **Sound:** the browser's Web Audio, tuned in a small mixing tool made for this room, [Sound Design](./sound-design.tsx)
- **Images:** Nano Banana 3, called only while making it. Nothing is generated while you listen
- **Built with:** Claude Code, using Claude Opus 5.6

It took two days. The 20 images I kept cost about $1 at Google's published prices.

## More about it

- [Visual Breakdown](./visual-breakdown.excalidraw): the room, layer by layer
- [System Design](./system-design.md): how the parts fit together, how the media is handled, and how far it can grow
- [How It Works](./background/how-it-works.md): the technical guide, for changing it or adding a record
- [Sources and Credits](./background/sources-and-credits.md): every film, recording and picture in it
