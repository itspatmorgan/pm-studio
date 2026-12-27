---
studioId: r1aknvcgepcmsxvj
title: How It Was Made
---

Rua dos Azulejos is a street in Lisbon where every house wears a different tradition of Portuguese tile. This page is for anyone reviewing it: how each part is made, why we chose to do it that way, and what took the most work. The [Design Brief](./design-brief.md) says what we were after, and [Tile History](./tile-history.md) covers the tiles and credits.

## In short

- **Nano Banana makes the place.** The houses, tiles, sign, lookout, drainpipes and lamps are all pictures it made. None of them is a photograph of a real building.
- **Code makes it one street.** The browser lines up the pictures, gives them one sky, one light and one weather, and adds the movement, sound and 3D tile.
- **Designing a house is free.** Visitors tile the blank house in their own browser, with no model involved.
- **Building a house costs money, so we do that ourselves.** Nano Banana builds new houses in a local studio, where we choose what joins the street.

## Who does what

| Part | How it's made | Why |
| --- | --- | --- |
| Houses and tiles | Nano Banana 3 | It gives a place texture, weather and variety that we couldn't draw by hand |
| A new house's name, caption and colors | Gemini 3.8 Flash | Short writing, returned as data the page can use |
| Checking a new house | Gemini 3.8 Flash counts its floors | An image model doesn't always follow instructions, so something has to look at the result |
| A visitor's own house | Canvas, in the browser | Instant, free, and works for everyone at once |
| The tile in your hand | WebGL, with our own small 3D engine | You can turn it over and see light move across the glaze, which a picture can't do |
| The sign being painted | A moving mask over two pictures | The lettering stays exactly as designed, and spelled correctly |
| Time of day | The sun's height over Lisbon, worked out in the browser | It's true to the place and needs no outside service |
| Rain | Lisbon's weather from Open-Meteo, and rain drawn in the browser over the pictures we already have | It rains when Lisbon does, and no house has to be made again for it |
| Sound | Freely licensed recordings. The street, bells, tram and birds were recorded in Lisbon. The guitar is a separate solo. The rain is made in code | Nothing else we synthesized sounded like being there |
| Controls | Material 3, rebuilt from Google's published sizes, in Google Sans. [Design System](./design-system.tsx) shows where we use it, and where we left it on purpose | Familiar, quiet, and at home among Google's own products |

It's a React view, and the published version is only static files. We made the first versions in Google Antigravity, with Gemini 4 Neon and Claude Opus 5.5, and have developed the street in Claude Code with Opus 5.5 since. All of it lives in Design Studio.

The pictures are taken apart in the [Visual Breakdown](./visual-breakdown.excalidraw), the sound is mixed in [Sound Design](./sound-design.tsx), and the versions that came first are in the [Evolution](../early-versions/evolution.excalidraw).

## How a house gets made

There are two ways, and they start from the same three questions: which tradition, what goes on the tile, and which colors.

```mermaid
flowchart TD
  accTitle: Two ways to make a house
  accDescr: Both start from the same three questions. Visitors get a house tiled in their browser and a link. In our local studio, Nano Banana paints a tile and photographs a house, its floors are counted, and it joins the street.
  Q[Tradition, tile, colors]
  Q -->|Any visitor| A[The browser tiles the blank house]
  A --> B[A link or a postcard to share]
  Q -->|Our local studio| C[Nano Banana paints the tile]
  C --> D[Nano Banana photographs a house wearing it]
  D --> E{Three floors?}
  E -->|Yes| F[Level it, save it, add it to the street]
  E -->|No| G[Try once more, then refuse it]
```

### A visitor's house

- **Tiles:** patterns are drawn in code. Pictures such as the swallow and the sardines are tiles Nano Banana painted once, and the browser recolors them. You can also draw your own.
- **Wall:** a mask of the blank house marks which parts are wall. The tiles go behind the windows, shutters and ironwork and keep the photo's real shadows, so the result looks photographed.
- **Sharing:** the whole design is in the link, even a drawing. We store nothing, so there's no account, no database and nothing to moderate.

### A Nano Banana house

1. Nano Banana paints one square tile. The request describes how that tradition was made, the subject and the colors.
2. It then photographs a house covered in that tile. We send three pictures: the tile, the edge of the house next door, and a plain drawing of where the roof, floors and pavement go.
3. Gemini counts the floors. A house without three is tried once more, then refused.
4. The browser finds the roof and pavement in the photo and scales it slightly to meet its neighbors.

We estimate **12–14¢ a house** from Google's published prices, and about 4¢ more if it needs a second try. We haven't checked that against a bill. It takes about half a minute.

## Decisions we'd expect questions about

### Why can't visitors use Nano Banana?

Every house costs money, and an open form lets anyone with the link spend it. At 14¢ a house, 1,000 houses a day could cost about $140 a day. Strangers' words and pictures would also appear on the street with nobody checking them.

So we split *designing* from *building*. Designing is the part people enjoy, and it's free and unlimited. Building stays in a local studio, where we can show it live and choose every house that's added. The key stays there too, and never reaches the browser or the published site.

Opening it up would take a small server to hold the key, limits per visitor and per day, storage, and someone to review what's made. We also considered invitations and one chosen design built each day. One a day would cost about $3 a month and keep the street growing. Neither is built.

### Why pictures, when so much of it could be 3D?

The 3D wall taught us this. A whole building in 3D looked like a model, however much detail we added, and a photograph is believed at once. One tile in 3D is different: it's small enough to look real, and turning it is the reason to have it.

### Why are the houses imagined?

A real house would bring a real address and owner, and facts we'd have to get right. Each house shows what a tradition looks like instead. Captions give a period, never a year, and say where those tiles were really used. A new house is called a remix and never passes as historical. Nobody who studies azulejos has checked our houses or captions yet, and we'd like someone to.

### Why does the street run backwards in time?

New houses join at the start, beside the blank one, so there's always something new near the door. From there you walk back from Modernist to the early 1500s, and the street ends at a lookout with *Até amanhã*, "see you tomorrow".

### Why doesn't the rain change the houses?

Every house would need a rainy version in every light. That's four more pictures for each of ours, and visitors' houses, made in the browser, could never have them. So the rain is drawn over the street as it is: a grey sky, an overcast grade for each light, mist, a sheen on the walls, falling rain with splashes, and each house reflected in the wet stones. Any house anyone makes is rained on the same way, with nothing added to it.

Only the two open scenes, the sign and the lookout, needed new pictures, because their sky and city are part of the picture. That's eight, made once by us.

### Why is there so little explanation?

It should work for someone who knows nothing about azulejos. You arrive somewhere and look around, and the history is there when you open a house. Whenever a label or control wasn't helping someone look or make, we took it out.

## What took the most work

### One sky

This was harder than we expected. Each picture arrived with its own sky, so the street changed weather at every house.

- **First we tried lighting alone.** A filter over each photo dimmed the houses, but clouds stayed golden after dark and the sky still broke at every join.
- **Then we took the sky out of the photos.** Code finds each roof's edge and cuts along the tiles. One sky color now runs behind the whole street.
- **The sign and the lookout had to match it.** Their skies are part of the picture, so each has its own version for every light, graded to meet the houses.
- **Small faults gave it away.** A white fringe above the roof tiles and hairlines between houses were only a pixel or two wide, and both broke the illusion.

We dropped dawn, which was too close to golden hour to notice. Each light should earn its place. True night did, and joined later, with windows lit.

### The sign

The sign has to be read, be painted as you watch, and then hand over to the blank house in the center of the frame. One picture couldn't do that in every window.

- **Two signs.** Most windows get a narrower sign and very wide ones a longer one, so the blank house can sit in the middle with the name beside it. In a narrow window or on a phone, the name has had its moment by then, and the house takes the frame.
- **Only the panel is new.** We made the narrower scene by taking a slice out of the existing pictures and adding a new tiled panel. That kept the sky, castle and light identical.
- **The painting.** Each scene has a version with the words and one without. A soft brush-shaped mask follows each word and uncovers the painted one, and the two swallows come last. Each sign has its own brush path.
- **The arrival.** The camera starts square on the sign, then pulls back and along to the blank house, a nod to Wes Anderson. At first it settled on the sign wherever the whole name couldn't fit beside the house. Now it always ends on the house, because that's what the sequence is introducing. It works out its framing from the window's shape, and any click, key or scroll hurries it.

### Houses that belong together

- **Invented neighbors.** The first photos had slivers of other buildings, chimneys and a tree that couldn't be there. We removed them, then changed the request so they don't come back.
- **Uneven heights.** Every roof and pavement now meets the same two lines.
- **Four floors.** One house came back with an extra floor. The drawing, a firm rule and the floor count all came from that.
- **The joins.** A drainpipe covers each seam and carries a lamp that lights both houses after dark. We drew both in code at first, and they looked drawn. They're now cut out of one Nano Banana picture, and the pipe runs up to the roof tiles because any gap showed the seam.

### The form

It began with swatches, a text box and buttons all at once, and it was hard to tell what you'd get. Now it asks one question at a time, and the answers are things to look at. Traditions that made patterns offer patterns, and only those that painted pictures offer pictures.

### Opening a house

The tile used to appear over a blurred street, which cut you off from the house it came from. Now the street slides over, and the house stays sharp beside its tile. The blur first had a hard edge that looked like frosted glass over half the street. It now falls away gradually.

### Rain

Rain was the first weather, and it had to arrive without touching the houses (see [above](#why-doesnt-the-rain-change-the-houses)). Most of the work was making it feel like one wet evening rather than an effect laid on top.

- **One sky, again.** The houses' sky is a color in code, and the two open scenes' sky is in a picture. Nano Banana relit each scene for rain, but never lined up with ours, so we take only its sky and its change of light, and keep our own picture for everything else. The painted words still line up with the brush to the pixel.
- **Seams and smears.** Grey edges between the scenes and the houses, a dark column above a pillar, and a grey streak under the lookout's jacaranda each took their own fix. The streak came from sampling the sky across one row of pixels that ran through the tree's lowest leaves.
- **Changing the light while it rains.** Each change briefly flickered: the scenes' skies started fading a fifth of a second after the houses', and the page stalled for up to 170 ms as it recolored the lamps. Now everything starts on the same frame, with every picture made ready first, and the lamps' colors are kept once made. The guitar went briefly out of tune at each change too, because the reverb's delay glided. Now one delay gives way to the next instead.
- **The controls follow the light.** At blue hour and night the controls turn dark with the street, and back again as day comes, over the same fade.
- **Its sound.** There's no recording of rain on this street, so it's made in code: a filtered hiss that swells with the wind and the ticks of near drops, in a 19-second loop. The first version had drops that rang as they landed and drips from the gutters. They sounded made, so we took them out. The street's own sound drops back under the rain, as fewer people are out.
- **Mixing it in.** At first the rain was 9 to 14 dB louder than the street, and far brighter. In the Sound view it's now its own track in every light. It sits about level with the street, a little under it by day and over it at night. It's warmer, darker as the light goes, and more of it comes back off the houses in the bigger night street.

### Sound

Apart from the rain, synthesized sound felt fake, so everything is a recording. We cut a motorbike and some shouting, and held back honks and squeaks at their own pitch so footsteps and voices stay natural. It starts with the opening, at 35% volume. Browsers can hold sound back until the first tap, so the opening offers that tap. Buttons are silent.

## What we learned about working with Nano Banana

- **Show it.** A plain drawing of the floors, beside a clear rule, gave us the right house on the next try.
- **Give it one job per picture.** Ask for the house. Add the sky, light and lamps separately, where they can be shared and changed.
- **Check what comes back.** Anything the street depends on is measured or counted afterward.
- **Fix a good picture before making another.** Most repairs reused pixels we already had, which cost nothing and kept everything else the same.
- **Watch your own request.** The tree we had to remove was there because our wording asked for its shadows.

## What isn't finished

- Phones work, but the street was designed for a wide screen. Opening a house there still blurs the street behind the tile.
- Every house a visitor designs is the same building, so several in a row would look alike apart from their tiles.
- A link to a house you design shows the street's picture in a message, not your house.
- The rain hasn't been tried on a real phone yet, where its extra layers cost the most.

The Design Brief has more [open questions](./design-brief.md#open-questions).
