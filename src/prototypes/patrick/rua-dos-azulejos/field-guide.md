---
studioId: qptsyxrm8nedzj9p
title: Field Guide
---

# Rua dos Azulejos: Field Guide

A street in Lisbon where every house wears a different tradition of Portuguese tile. You stroll along it, pull a tile off a wall to look at it up close, and add a house of your own, tiled in a pattern you made with Google's models.

The bar is something Google could link to from its homepage on a day that matters to Portugal, the way it does with a [Doodle](https://doodles.google/). It should hold up for someone who arrives knowing nothing about azulejos and has no instructions to read.

## What we're after

- **A place first.** You land on a street, and it looks real. Controls stay at the edge, and nothing needs explaining before you start.
- **From the street to your hand.** The photograph gives you the place, and the 3D tile lets you hold a piece of it. Moving between the two should feel like one motion.
- **History you can build on.** The old houses are there to look at, and also to borrow from. Every new tile starts from one or two of them.
- **One continuous street.** Level ground, matching rooflines and the same light, so a new house looks like it was always going to be next door.
- **Made by hand.** Azulejos are painted by people, and it should show. The street's name is on a tiled wall at its start, the way Lisbon signs its streets, and it gets painted as you arrive.
- **Only what's needed.** If a label, a control or a number doesn't help someone look or make, it goes.

## The six traditions

*Azulejo* comes from the Arabic *al-zulayj*, a small polished stone. It has nothing to do with *azul*, the Portuguese for blue. Portugal has used tiles for five centuries, and the way they were made, colored and repeated usually tells you when.

| Tradition | Period | How it was made | What to look for | Where you'd have seen it |
| --- | --- | --- | --- | --- |
| **Hispano-Moresque** (*hispano-mourisco*) | Early 1500s | Imported from Seville. Ridges of clay (*aresta*) or greasy lines (*corda seca*) keep the glazes apart | Stars and interlace in green, amber, blue and black | Palaces and churches, above all the palace at Sintra |
| **Pattern Carpets** (*padrão*, *tapete*) | 1600s | Painted on white tin glaze, in patterns that repeat over a whole wall | Large repeats with borders. The diamond point (*ponta de diamante*) imitates cut stone | Church walls |
| **Blue and White** (*azul e branco*) | 1690–1750 | Cobalt painted freehand on white | Big painted scenes, or single tiles with one small drawing each (*figura avulsa*) | Churches, palaces and monasteries |
| **Pombaline** (*pombalino*) | 1755–1800 | Simple patterns, made quickly and in quantity to rebuild Lisbon after the earthquake | Stars, diagonals and flowers that join at the corners | Lisbon's rebuilt buildings |
| **Facade Tiles** (*azulejo de fachada*) | 1840–1910 | Factory made: stenciled (*estampilha*), molded in relief, or painted by hand | Crisp stencil edges, strong color, one pattern over a whole building | House fronts, on streets across the country |
| **Modernist** (*modernista*) | 1950s–1970s | Flat glazes in abstract shapes, designed by artists | Arcs, diagonals and an uneven rhythm | Metro stations, stairways and other public places |

The street has seven houses for these six traditions. Facade Tiles has two, one stenciled and one painted, because that's the period when tiles took over the street.

### How we talk about them

- **Lead with the tradition, in plain words.** "Pombaline" is the name on the house. Pattern names such as *Ponta de Diamante* belong in the caption, if anywhere.
- **Give a period, never a year.** Our houses are imagined, so a single year or a street address would be a made-up fact.
- **Say where the tiles really were.** Covering whole house fronts only became common in the mid-1800s. Putting a 1500s palace tile on a townhouse is our invention, so its caption says where that tile belongs.
- **Keep old and new apart.** A house someone adds is a "New remix" and names what it was inspired by. Its caption never claims it's historical.
- **It starts in the open.** The name is on a low garden wall, with the castle of São Jorge on its hill behind. The wall matches the one at the far end, so open sky and Lisbon bookend the row of houses.
- **You arrive by camera.** The first shot comes up out of the dark, square on the tiled wall, with nothing else on screen. The name is painted, then the camera pulls back and along until the blank house stands in the middle, and the controls rise into place. It takes about ten seconds, and any click, key or scroll hurries it. Links to a house, still pictures and reduced motion skip it. `_lib/arrival.ts` holds the framing.
- **Every shot is square on.** The camera faces the street flat and moves in straight lines, and each stop puts its subject in the middle. The opening always ends with the blank house in the center, because designing it is what the street is asking you to do. Its button is the only one for designing on screen there. The bar's appears once you walk away, as the way back. A quieter **Explore the street** leads to the other houses. With room, the sign and the next house stand on either side, and a longer sign fills very wide windows.
- **Light shows where you are.** The house under your pointer catches the sun while a cloud passes over the others. After dark the street lamps on either side of it burn brighter instead. The two open scenes don't react, because there's nothing in them to open, and they have their own pictures for each light, with the windows of the city lit after dark.
- **The tile never leaves its house.** Open a house and the street slides over to make room. The tile takes the room its card leaves, at any window size. The house stays sharp and lit, the light and focus fall away gradually on either side, and the tile comes out of the wall to sit beside it, so you see the piece and what it makes together. From there you can remix it or keep its postcard. A phone has room only for the tile, so there the street blurs behind it for now.
- **It's the same time here as in Lisbon.** The light follows the real sun there, and a line says the time as you arrive, and only the time. The light button tries the others, then comes back to Lisbon's. The sun's height is worked out in the browser, in `_lib/lisbon.ts`.
- **The opening has depth.** Its picture is cut into sky, city, wall and orange branch (`street-start-*`), and what each one hid is filled in. The far parts lag as you pass and the branch runs ahead. Clouds and leaves move so slowly that you notice them only if you stay. With reduced motion on, they hold still.
- **Four lights, one sky.** Daylight is clear and blue, golden hour is low and warm, blue hour lights the lamps, and after dark there's little else. They follow the sun over Lisbon. Each one is a single sky, pavement and color of light for the whole street. The houses take theirs from `StreetApp.module.css`, and the two open scenes have the same ones in their pictures, so a change to one means changing the other.
- **After dark, people are home.** About half of each house's windows are lit, in its own pattern. The light comes from a second Nano Banana photo of the same house at night, and only the lit windows are kept from it (`street-*-windows.webp`), laid over the first. The wall stays the same photo, dark except where the lamps reach it. A phone fetches these only when it's night.
- **Lamps join the houses.** A wall lantern hangs where each house meets the next. After dark it lights both of them, so the glow carries across the join. The lamp and its drainpipe are one Nano Banana picture, cut out, and the pipe runs up to the roof tiles to cover the seam.
- **One unbroken row.** Each photo is only its own house, under open sky. Nothing in it can come from a place that isn't on the street, such as a neighbor, a chimney or a tree.
- **Newest first.** After the sign and the blank house come the newest houses, then the traditions from Modernist to Hispano-Moresque. Walking along the street is walking back in time.
- **It ends in the open.** After the oldest house the street opens onto a *miradouro*, a lookout over Alfama's rooftops and the Tagus. Its tiled wall says *Até amanhã*, "see you tomorrow", because the street keeps growing. The words are brushed on as you arrive, as the sign's are.

## How a house gets made

The first house on the street is blank, and it's yours to design. Every other house is one of the street's own, built with Nano Banana.

You answer three questions, one at a time:

1. **Which tradition,** or which two to blend?
2. **What goes on it?** Blue and White and the painted facades offer pictures from Portugal, such as a swallow or sardines. The other traditions rarely showed things, so they offer patterns, such as a star, a lattice or a diamond point. You can also keep the tradition's own tile, or draw your own.
3. **Which colors?** The tradition's own, or up to four of any you like.

The blank house is tiled as you choose, with all of it in view beside the form, right in the browser. No model is involved, so it's instant, free and works for everyone. The tiles go behind the windows and balconies in the photo, and keep its shadows. When it's finished, you can send a link or save a postcard. The whole design is in the link, so nothing is stored.

### Postcards

Every house has one, yours included. It's a 4 × 6 inch card with the house's picture set into it, its name, when it's from and a line about its tradition. Every house is shown at the same scale, from roof to pavement and between its neighbors, always at golden hour. The stamp is the house's own tile, canceled with the day you open it. The line comes from `inShort` in `_data/eras.ts`, and `_lib/postcard.ts` draws the card.

A house's postcard is on the house's own card. The bar along the street is for the street as a whole, so it has **Share** instead: a picture of the whole street from end to end, and its link to copy.

### Built with Nano Banana

The street's own houses are built here, in a local studio. This is the only part that costs anything:

1. **[Nano Banana 3](https://ai.google.dev/gemini-api/docs/image-generation)** paints the tile, from your choices or your own words. **[Gemini 3.8 Flash](https://ai.google.dev/gemini-api/docs/models)** writes its name, caption and colors.
2. The tile is fired and laid in 3D while **Nano Banana 3** photographs the finished house, matched to the edge of the one beside it. Every house has **three floors**, at the same heights along the street. The width, windows, balconies, trim and door are free to vary. The model gets a plain drawing of those floors (`_lib/elevation.ts`), and **Gemini 3.8 Flash** counts them in the photo. A house with the wrong number is photographed once more, then refused. Every photo is then scaled a little so all the roofs and pavements line up.
3. The house joins the street beside the blank one and is saved, with its details in `_houses/` and its pictures in `hosted-media/houses/`.

In a local studio, **Maker** at the street's top right has three tools for this:

- **Build with Nano Banana** turns building on or off. Off, the street is as visitors see it, and the Maker button hides until you point at its corner.
- **Queue** holds several designs and builds them one after another, with the cost on the button. Built houses wait there until you keep or remove them, and a reload doesn't lose them.
- **Play a build again** shows how a finished house was made. It sends nothing to a model, so it's free and can't fail in a demo.

The seven historical houses, their tiles, the sign, the lookout, the drainpipes and the lamps were made with Nano Banana too. They show what each tradition looks like and aren't photographs of real buildings or tiles.

The server code is in `_functions/`. It runs only in a local studio, with a key in `.env.local`.

## How it sounds

Sound is most of what makes this a place, and it's the easiest thing to get wrong. It should sit just above silence, so that you'd notice it stopping more than you notice it playing.

- **It starts with the opening.** The street comes up out of the dark and out of silence together. Browsers hold sound back until you've touched a page, so where that happens the opening shows **Turn on sound**, and the first tap starts the street without skipping the rest.
- **On a phone, you ask for it.** Safari never starts sound from a swipe, and an iPhone on silent mutes web pages. So a tap during the opening, or **Turn on sound** in the bar, plays it out loud, and nothing else does.
- **Everything is a real recording.** The street, bells, tram, birds and knife sharpener were all recorded in Lisbon. The guitar wasn't. Nothing is synthesized.
- **It's mixed like a film.** One thing at a time has your ear. The street sits low, and when the guitar plays it drops back further, a breath before the first note. Trams and bells wait their turn. Music and bells come back softly off the houses, which is the one part worked out in the browser.
- **One street underneath.** By day it's a morning beside the cathedral, without the motorbike that went past. At dusk it's an evening in Alfama, and late at night the same street, much quieter.
- **A moment now and then.** Every minute or two something happens a little way off: birdsong, a church striking the quarter, a tram, a knife sharpener's flute, or from dusk the hour. Late at night only the bells are left. It never repeats the one before, and it stays at its spot as you walk past.
- **Someone plays guitar.** From golden hour on there's a musician with one spot on the street, towards the older houses. You hear a phrase of 7 to 16 seconds, then nothing for a minute or so. It's a Spanish classical guitar, because no Portuguese guitarra we could use was recorded cleanly enough. The first comes as the opening lands. It carries the whole street, distant and full of echo from the first house, then closer and clearer as you walk up. Late at night it's further off still. It should never feel like listening to a song.
- **The lookout is open air.** At the end of the street the bed drops back, and only birds and bells carry.
- **Closeness is quiet.** With a tile in your hands, the street sounds soft and distant.
- **You hear the making.** The tile scrapes out of the wall and knocks back into it. A new one is painted with a brush, fired in a kiln, then laid piece by piece.
- **No ticks, no noise removal.** Real streets are full of tiny sharp sounds, a few thousandths of a second long. Played this quietly, they come across as static, so they're taken out, and everything longer stays. Noise removal does the opposite: it makes a quiet street flicker.
- **Nothing leaps out.** The street recordings had honks, squeaks and someone shouting. The shouting is cut, and anything else that jumps well above the street is held back at its own pitch, so footsteps and voices stay as they were.
- **Buttons are silent.** Only things you could really touch make a sound.

### Working on it together

The **Sound** view is the desk where the street is mixed, by people and by Claude, on the same mix. The street plays things at random, so the desk plays a fixed take of each light instead, through the street's own mix: 0:42 is the same instant for everyone.

- **One mix.** It's the file `_sound/mix.json`, and the street plays with it. What you move is saved as you move it. What's changed in the file shows up on the desk while it plays, lit for a moment. Both can work at once.
- **Each light has its own.** Day, golden hour, blue hour and night are mixed apart. So are the tiles, brush and kiln.
- **Tracks.** Each has EQ, compression, an amount of reverb, and a level. There's one reverb, as there's one street: its length, delay and tone are under **Reverb**. **Whole scene** shapes everything together. There's no pan, because where a sound sits depends on where you stand.
- **One recording.** Click a sound in the timeline to set its level, high cut and reverb on their own.
- **Compare.** **B** switches between the mix and an earlier version as it plays. Versions are in `_sound/versions/`, and `about` says what was done to each light and why.
- **Notes.** **M** notes what you just heard. They're in a panel that stays closed until it's wanted, and in `_sound/notes/`, one file each. Whoever acts on one answers in its `reply` and sets its `status` to `done`.

To change the mix from its file, edit only the settings you mean to. The names, limits and plain values are `PARAMS` in `_lib/soundMix.ts`, and a setting left out is plain. Then keep a version that says why. `mix-render.mjs.txt` and `mix-report.py`, in `hosted-media/originals/recipes/`, measure how loud each sound is against the street. What the first mix aimed for:

- **Guitar:** 5 to 9 dB over the street.
- **Birds and bells:** about level with the street by day, and bells 2 to 3 dB over it after dark, with more reverb.
- **Tram:** 3 dB over, and nearly dry, because it passes right by you.

Before judging static, quit the iOS Simulator. It makes a Mac drop bits of sound that aren't missing from the recordings.

Notes, versions and the mix save only in a local studio.

The street's sound is in `_lib/streetSound.ts`, what it shares with the desk is in `_lib/soundMix.ts`, its recordings are listed in `_data/streetSounds.ts`, and the clips are in `hosted-media/sounds/`.

## Where the pictures and recordings live

The street is mostly pictures and sound, and they change far more often than the code. So they're kept by the studio's Media module, not in Git, which would keep every version for good. They're still imported by their path, and the published street serves them as its own files.

- **`hosted-media/pictures/`**: everything the street shows.
- **`hosted-media/sounds/`**: everything it plays.
- **`hosted-media/houses/`**: pictures of houses made in the local studio.
- **`hosted-media/originals/`**: what those were made from: Nano Banana's full-size pictures, the uncut recordings, and the scripts that cut them. The page never loads these. Start here to change a picture or a sound, not from the finished file.
- **`assets/`**: only the portrait and signature in **About the street**, which are small and settled.


## What's in this folder

- **[Street](./street.tsx)**: the current direction, and what this guide describes.
- **[Exploded Street](./exploded-street.excalidraw)**: every picture the street is made from, pulled apart to show how they fit together. Its angled layers are made by `hosted-media/originals/recipes/exploded.py`.
- **[Sound](./sound.tsx)**: the desk where the street's sound is mixed.
- **[How It Was Made](./how-it-was-made.md)**: how each part works, why, and what took the most work. Start here to explain the project to someone.
- **[Evolution](./evolution.excalidraw)**: the three major iterations side by side, with what led from each to the next.
- **[Tile Wall](./tile-wall.tsx)**: the second iteration, a 3D wall of tiles. We kept the tile you can hold, and left the wall because it looked like a model of a place.
- **[Restoration](./restoration.tsx)**: the first iteration, a game about cleaning and mending a facade. We set aside the conservation theme, the steps and the scoring.
- **[Tile Atlas](./tile-atlas.tsx)**: a reference sheet from the first iteration. It has five patterns and its own older names for them.

## Open questions

- **Adding houses in public.** Visitors to a published site can't add houses yet. That needs functions that run online, a spending limit, somewhere to keep what people make, and a way to review it.
- **A street that keeps growing.** Seven houses fit in the bar at the bottom. Fifty won't. How do you find your house again, or a friend's?
- **The wait.** A new house takes about half a minute. Laying the tiles in 3D helps. Is it enough?
- **Phones.** The street was designed on a wide screen. What's the right version for a hand?
- **The right level.** The sound was balanced by measurement. It still needs listening to, on laptop speakers and in headphones.
- **A historian's eye.** The history here comes from published sources, but nobody who studies azulejos has checked our houses or captions.

## Sources and references

Everything here that came from somewhere else. The pictures of houses, tiles, lamps and the street sign aren't listed, because we made them with Nano Banana.

### History

- [Azulejos in Portugal, National Azulejo Museum on Google Arts & Culture](https://artsandculture.google.com/exhibit/the-azulejo-in-portugal-an-identitary-art-a-world-heritage-%C2%A0/IAIC70vTvN7aIg): overview of the traditions
- [Corda-seca tiles with an armillary sphere](https://artsandculture.google.com/asset/corda-seca-tiles-with-an-armillary-sphere-0001/GQHCBYVZrlIM8Q): the Seville tiles at Sintra, about 1508
- [17th-century pattern azulejos](https://artsandculture.google.com/asset/17th-century-pattern-azulejos/8AGGiKI4phHV2w): pattern carpets
- [How Portugal keeps alive an iconic 500-year-old art form, National Geographic](https://www.nationalgeographic.com/magazine/article/how-portugal-keeps-alive-an-iconic-500-year-old-art-form): the 1755 earthquake and the move outdoors
- [Pattern azulejos, Fábrica Roseira](https://artsandculture.google.com/asset/pattern-azulejos-fabrica-roseira-fabrica-roseira/kQGgwvTalzg02Q?hl=en): facade tiles from the mid-1800s
- [170 years of Viúva Lamego, Observador](https://observador.pt/especiais/uma-pequena-fabrica-ou-um-grande-atelier-os-170-anos-da-viuva-lamego): the pottery and its building
- [Lisbon's subway, Rossio station](https://artsandculture.google.com/asset/lisbon-s-subway-rossio-station/OQGpoJRff1H2Qg): Maria Keil and the Metro

### Google's models and design

- [Image generation with the Gemini API](https://ai.google.dev/gemini-api/docs/image-generation), and Google DeepMind's [prompt guide for Nano Banana](https://deepmind.google/models/nano-banana/prompt-guide/): how tiles and houses are made
- [Gemini models](https://ai.google.dev/gemini-api/docs/models): what's available, and what each is for
- [Material Design 3](https://m3.material.io/get-started): the street's controls come from this studio's [Material 3 system](/systems/mjtm3petbytyk4py), with Google's blue in place of its purple. It follows Google's [tabs](https://m3.material.io/components/tabs/overview), [buttons](https://m3.material.io/components/buttons/overview), [switch](https://m3.material.io/components/switch/overview) and [text field](https://m3.material.io/components/text-fields/overview), at the sizes Google publishes in [Material Web](https://github.com/material-components/material-web). Colors, corners and movement follow its [color roles](https://m3.material.io/styles/color/roles), [shape](https://m3.material.io/styles/shape/overview-principles) and [motion](https://m3.material.io/styles/motion/overview)
- [Google Sans](https://fonts.google.com/specimen/Google+Sans): the type in the controls, open source under the [SIL Open Font License](https://openfontlicense.org)

### The company we'd like to keep

- [Google Doodles](https://doodles.google/): the homepage moment we're aiming for
- [Google Arts & Culture](https://artsandculture.google.com/): where this history already lives
- [Chrome Music Lab](https://musiclab.chromeexperiments.com/) and [Quick, Draw!](https://quickdraw.withgoogle.com/): you're making something within seconds, with nothing to read first
- [Experiments with Google](https://experiments.withgoogle.com/): the wider collection

### Recordings

All are from [Freesound](https://freesound.org/). The guitar is shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which asks for credit and a note of what we changed. The rest are in the public domain ([CC0](https://creativecommons.org/publicdomain/zero/1.0/)), and we credit them anyway.

- [Morning by the Sé, Lisbon](https://freesound.org/people/soundandmelodies/sounds/776247/) and [evening in Alfama](https://freesound.org/people/soundandmelodies/sounds/776254/), by soundandmelodies: the street by day and at dusk
- [Night at São Pedro de Alcântara](https://freesound.org/people/abomfim/sounds/510981/), by abomfim: the church bells and the tram
- [Classical guitar sweet español melody](https://freesound.org/people/ValentinSosnitskiy/sounds/568316/), by ValentinSosnitskiy: the guitar, cut into three parts, with its clicks taken out and the top end softened
- [Knife sharpener's flute](https://freesound.org/people/hcv242/sounds/581728/), by hcv242
- Birdsong in Alfama, [one](https://freesound.org/people/Refrain/sounds/271358/) and [two](https://freesound.org/people/Refrain/sounds/272212/), by Refrain
- [Tile set down](https://freesound.org/people/moxobna/sounds/133893/) by moxobna, [tile scraping](https://freesound.org/people/231372/sounds/708905/) by 231372, and [tiles clinking](https://freesound.org/people/mannhawks/sounds/148356/) by mannhawks
- [Brush strokes](https://freesound.org/people/krokoi63/sounds/415518/) by krokoi63, and [a wood-fired kiln](https://freesound.org/people/nicotep/sounds/761354/) by nicotep
