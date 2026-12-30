# Working notes

For whoever works on Rua dos Azulejos, person or agent. The underscore keeps this out of the list visitors see. What we're after is in [the design brief](./making-of/design-brief.md), and the history and every source are in [Tile History](./making-of/tile-history.md). Change those too when a change here makes them wrong.

## How the pages are arranged

The street comes first. `visuals/` holds what's in use outside it: its tile on the studio's Home and the picture its link shows. `making-of/` holds what supports it: how it was made, layer by layer, its sound, the brief and the history. `early-versions/` keeps what came before, starting with Evolution. The order is in `meta.json`.

`videos/` holds the thread that shows the street on X: a video for each post, and **Thread**, a view of the posts with their videos, where the words are edited in place (`_thread/posts.json`). The videos' scripts are in `videos/_film/thread/`, and the [Videos module](../../../modules/film/README.md) says how to make another round. The full-size files to post are the prototype's exports. Earlier rounds and full-size cuts are only on the computer that made them, so on another one a video that needs changing is filmed again from its script. Changing `street.ts` there films every take again.

## How the street behaves

- **It starts in the open.** The name is on a low garden wall, with the castle of São Jorge on its hill behind. The wall matches the one at the far end, so open sky and Lisbon bookend the row of houses.
- **You arrive by camera.** The first shot comes up out of the dark, square on the tiled wall, with nothing else on screen. The name is painted, then the camera pulls back and along until the blank house stands in the middle, and the controls rise into place. It takes about ten seconds, and any click, key or scroll hurries it. Links to a house, still pictures and reduced motion skip it. `_lib/arrival.ts` holds the framing.
- **Nothing is redrawn while the opening plays.** Everything the opening ends on is drawn behind the dark, at the size it will rest at, and the camera only moves that drawing. The browser keeps it as long as each frame just says where the camera is (`will-change` on `.world`, moved by script in `StreetApp`): given the whole move ahead as an animation, Chrome draws the street again at its largest size and again as it stops, which showed as a flicker. Houses out of the shot are hidden and their photos wait. Nothing is rendered as the camera leaves the sign either, because Safari froze for a seventh of a second working out the page (`leave` tells the camera through a ref). The light and the wires over the street keep the width they had (`--led`), and a guest's house never joins beside the first one in view. The words are brushed on a small canvas at the photo's own size (`_components/BrushedWords.tsx`). Anything only prepared ahead of time waits until the controls are in (`_lib/opening.ts`).
- **The camera never seems to start or stop.** It drifts back slowly while the words are painted, and the pull takes over at the drift's speed (`_lib/arrival.ts`). The controls fade in as it slows, so they're there when it rests, with no pause between.
- **Every shot is square on.** The camera faces the street flat and moves in straight lines, and each stop puts its subject in the middle. The opening always ends with the blank house in the center, because designing it is what the street is asking you to do. Its button is the only one for designing on screen there. The bar's appears once you walk away, as the way back. A quieter **Tour the street** leads to the other houses. With room, the sign and the next house stand on either side, and a longer sign fills very wide windows.
- **Held upright, the street is a band.** On a window taller than it is wide, as a phone is held, the street stands as tall as a whole house with a little of each neighbor, so it still reads as a row. The sky goes on above it, and below it the street comes toward you: the rest of the road, the near curb and the calçada under your feet, each a little larger. They're cut from the pavement's own photo in the browser (`_lib/foreground.ts`), so they match it in every light. A Nano Banana picture of a nearer street could replace them later. The controls stand on the pavement, so nothing covers a house but its own button. The street never changes size or moves once it's there, which a phone shows as a stutter: a card covers the foot of the house for a while instead, and an open house's tile hangs in front of what's left of it. Only the form, which needs all of the house in view, makes it smaller. The opening's camera moves the sky, the street and the road together, as one picture. The road is part of the street's own scrolling, under the houses, so a finger moves both together; kept in step by script, it trailed them by a frame and wobbled. The 3D tile's canvas draws only while a tile is out. The window's shape decides this, not the device, so desktop and a phone on its side stay as they are. It's `UPRIGHT_UNDER` and `.upright` in `StreetApp`.
- **Light shows where you are.** The house under your pointer catches the sun while a cloud passes over the others. After dark the street lamps on either side of it burn brighter instead. The two open scenes don't react, because there's nothing in them to open, and they have their own pictures for each light, with the windows of the city lit after dark.
- **The tile never leaves its house.** Open a house and the street slides over to make room. The tile takes the room its card leaves, at any window size. The house stays sharp and lit, the light and focus fall away gradually on either side, and the tile comes out of the wall to sit beside it, so you see the piece and what it makes together. From there you can remix it or keep its postcard. Held upright, a phone has no room beside the house, so the tile comes out in front of it instead, with the card below. A window that's neither (a phone on its side) blurs the street behind the tile.
- **It's the same time here as in Lisbon.** The light follows the real sun there, and a line says the time as you arrive, and only the time. The light button tries the others, then comes back to Lisbon's. The sun's height is worked out in the browser, in `_lib/lisbon.ts`.
- **The opening has depth.** Its picture is cut into sky, city, wall and orange branch (`street-start-*`), and what each one hid is filled in. The far parts lag as you pass and the branch runs ahead. Clouds and leaves move so slowly that you notice them only if you stay. With reduced motion on, they hold still.
- **Four lights, one sky.** Daylight is clear and blue, golden hour is low and warm, blue hour lights the lamps, and after dark there's little else. They follow the sun over Lisbon. Each one is a single sky, pavement and color of light for the whole street. The houses take theirs from `StreetApp.module.css`, and the two open scenes have the same ones in their pictures, so a change to one means changing the other.
- **A new light is one fade.** The browser keeps the street as it was, draws it once in the new light, and fades one into the other (a view transition, `_lib/lightFade.ts`), rain included. The sky, houses, lamps and windows used to fade each for themselves: they started apart the first time, the lamps' shading jumped, and Safari drew some fades at 14 frames a second. It waits up to 1.5 s for the new light's pictures.
- **It rains when Lisbon does.** The weather follows Lisbon's too (Open-Meteo, asked from the browser every fifteen minutes, `_lib/weather.ts`), and the rain button turns it on or off. Rain is drawn in the browser over the photos the street already has, so no house is made again for it, and the houses people make stay dry: a grey sky and an overcast grade for each light, a low mist, a sheen on the walls, rain falling with splashes on the ground, and each house reflected in the wet stones in front of it, with its lit windows and the lamps' light after dark (`_components/Rain.tsx`). The reflections show most on a phone, where the road is in view. The two open scenes have their own rainy pictures, one Nano Banana picture of each scene in each light, eight in all (`hosted-media/originals/rain/`). The prompt asks to relight the photo for rain, with everything kept in place, no sun or shadows, haze over the city and no rain streaks drawn in. Only the new sky and the change of light are taken from each, so the words still line up for the brush (`hosted-media/originals/recipes/rain.py`). The rain's sound is made in code, a hiss and near ticks in one loop (`_lib/rainSound.ts`, made in a worker), and has its own Rain track in the Sound view, mixed for each light; the street's bed drops to 55% under it.
- **After dark, people are home.** About half of each house's windows are lit, in its own pattern. The light comes from a second Nano Banana photo of the same house at night, and only the lit windows are kept from it (`street-*-windows.webp`), laid over the first. The wall stays the same photo, dark except where the lamps reach it. A phone fetches these only when it's night.
- **Lamps join the houses.** A wall lantern hangs where each house meets the next, between four and five meters up, as they do in Lisbon. After dark it lights both of them, so the glow carries across the join. The lamp and its drainpipe are one Nano Banana picture, cut out, and the pipe runs up to the roof tiles to cover the seam. Each light's color and grade are drawn into the lamp's and the pipe's own pictures once (`_lib/tinted.ts`), rather than with a mask, a blend and a filter over every one: Safari can drop the first two for a frame as the street moves, and leaves the filtered metal out of a change of light.
- **One unbroken row.** Each photo is only its own house, under open sky. Nothing in it can come from a place that isn't on the street, such as a neighbor, a chimney or a tree.
- **Newest first.** After the sign and the blank house come the newest houses, then the traditions from Modernist to Hispano-Moresque. Walking along the street is walking back in time.
- **The tour goes house to house.** **Tour the street** walks down the street and opens each of the seven traditions in turn: the tile comes out of the wall, with a short story and one thing to look for. **Next house** puts the tile back and walks on. It goes at your pace, from Modernist back to the 1500s, and ends at the lookout with a way back to the blank house. `_components/TourCard.tsx` is the card, and the words are in `_data/eras.ts`.
- **Nothing cuts.** Closing a house sends its tile back into the wall while the street comes back to the middle, over about a second.
- **Neighbors never match.** Every house has the same height, floors, stone and light, so the street reads as one. Its layout is its own: how many windows across, how wide it is, where the door is and how the balconies run. Two houses side by side never share more than two of those, nor both their windows and their door. Each house's layout and the rule are in `_data/layouts.ts`.
- **It ends in the open.** After the oldest house the street opens onto a *miradouro*, a lookout over Alfama's rooftops and the Tagus. Its tiled wall says *Até amanhã*, "see you tomorrow", because the street keeps growing. The words are brushed on as you arrive, as the sign's are.

## How a house gets made

The first house on the street is blank, and it's yours to design. Every other house is one of the street's own, built with Nano Banana.

You answer three questions, one at a time:

1. **Which tradition,** or which two to blend?
2. **What goes on it?** Blue and White and the painted facades offer pictures from Portugal, such as a swallow or sardines. The other traditions rarely showed things, so they offer patterns, such as a star, a lattice or a diamond point. You can also keep the tradition's own tile, or draw your own. In a blend, the picture goes on one tradition's tiles and the other's stay as they are, and each choice is shown as that pair.
3. **Which colors?** The tradition's own, or up to four of any you like.

The blank house is tiled as you choose, with all of it in view beside the form, right in the browser. No model is involved, so it's instant, free and works for everyone. The tiles go behind the windows and balconies in the photo, and keep its shadows. The house is bare until you pick something, and **Start over** makes it bare again from any step, with an undo.

When it's finished, its card has a name to sign it with and one next step, and nothing else, so nothing unfinished goes out (`_components/WallSheet.tsx`). **Keep editing** goes back to the form, which has **Start over**.

- **Build with Nano Banana,** where building is allowed. That's the maker's local studio, and anyone with an invite. The house is painted, fired and photographed in front of you and joins the street for everyone.
- **Send to the street,** for everyone else. The design goes to Patrick's inbox (`_functions/send-house.ts`, kept in `_inbox/`). If it can't be sent, it's kept anyway and can be sent again from its card.
- **An invite** lets someone else build with Nano Banana on the live street: a link ending in `#invite=…`, with a name and a number of houses. It's kept in their browser and taken out of the address, so copying the address doesn't pass it on (`_lib/invite.ts`). Their houses go live for everyone right away, credited to them, and are kept online rather than in this folder (`_data/guestHouses.ts`). If a build fails after its tile is painted, trying the same design again reuses that tile.

Either way, that's where making a house ends. The card goes, and the house stays where it stood on screen while the blank house beside it is freed (the street stops snapping to houses for that moment, or it would jump). The street settles on it as it does when any card closes, and then its postcard is handed over. Closing the postcard leaves the street, with the house in the middle. Its tile comes out only if you open it. Another house starts from the blank house, as the first did; the house's card doesn't offer it again. Its buttons run from the main one, Remix it, to Remove, last. Houses next door are kept in the visitor's own browser (`_lib/ownHouses.ts`) and can be removed. Every choice shows on the wall at once, so there's no describing a tile in words: only Nano Banana could paint it.

### Postcards

Every house has one, yours included. It's a 4 × 6 inch card with the house's picture set into it, its name, when it's from and a line about its tradition. Every house is shown at the same scale, from roof to pavement and between its neighbors, always at golden hour. The stamp is the house's own tile, canceled with the day you open it. The line comes from `inShort` in `_data/eras.ts`, and `_lib/postcard.ts` draws the card.

The bar's houses come in at most three stacks, so it stays the same size however long the street gets: **Your houses** (only once you have one), **New houses** from visitors' designs, and the **Historic tiles** the street began with. A stack shows the house you're at when you're among them, and its next houses' tiles behind, with a count, so it reads as a stack in the dark. Hovering fans it out. Tapping opens a tray of its houses above the bar, dealt out one after another; choosing one walks there. Close, Escape or a tap anywhere else puts it away, and that tap presses nothing else. A stack of one goes straight to its house. Walking and the arrow keys still go house by house.

A house's postcard is on the house's own card. The bar along the street is for the street as a whole, so it has **Share** instead: a picture of the whole street from end to end, and its link to copy.

### Built with Nano Banana

The street's own houses are built here, in a local studio. This is the only part that costs anything:

1. **[Nano Banana 3](https://ai.google.dev/gemini-api/docs/image-generation)** paints the tile, from your choices. **[Gemini 3.8 Flash](https://ai.google.dev/gemini-api/docs/models)** writes its name, caption and colors.
2. The tile is fired, then flies into the middle of a wall of it, and the rest are laid outward from it, while **Nano Banana 3** photographs the finished house. The laying fills the screen in at most eight seconds; a longer wait is spent sealing it, a gleam of glaze crossing the front again and again, so nothing ever sits finished and waiting. The wait is learned from the last five photographs. When the photo is ready the last tiles go in quickly, the house goes up behind the front, and the front gives way to it in a focus pull: the house comes sharp first, then the street around it. **Play** on a finished house in Maker replays all of this at today's pace, with nothing sent.
   The tile is laid in 3D while **Nano Banana 3** photographs the finished house, matched to the edge of the one beside it. That edge is sent gray and soft, because the model otherwise copies the neighbor's tiles. Every house has **three floors**, at the same heights along the street. The rest comes from a plan, picked to differ from the houses on both sides (`_data/layouts.ts`). The model gets a plain drawing of those floors (`_lib/elevation.ts`), and **Gemini 3.8 Flash** counts them in the photo. A house with the wrong number is photographed once more, then refused. Every photo is then scaled a little so all the roofs and pavements line up.
3. The house joins the street beside the blank one and is saved, with its details in `_houses/` and its pictures in `hosted-media/houses/`.

A house is credited to whoever designed it, by `creatorName` in its details. An optional `creatorUrl`, added by hand, makes that name a link on the house's card. Flor de Limão Pombalina is Patrick's. Dia de Portugal is credited to Google Doodles, because the pattern comes from their 2023 Doodle for Portugal Day. Its border, blue shutters and the line by Camões under the roof were added to the finished photo in a second pass. The frieze was lettered by hand first, so the model had the right spelling to paint.

In a local studio, **Maker** at the street's top right has three tabs:

- **Build** lists the designs people sent, with their tiles and colors. Pick some and press **Build**: the bar below says how many, what they'll cost and how long they'll take. Nothing goes to Nano Banana before that. They're built one after another, each saying in its row which step it's at, and one picked meanwhile waits for another press. One that fails stays in the list to pick again. Built houses wait at the top, under **Ready to look at**, until you add them to the street or discard them, and a reload doesn't lose them. What's been picked or declined is remembered in this browser. The maker's own design is built from its card, as an invited guest's is.
- **Invites** makes links for the live street, five houses each, and shows what's been built and spent this month. Turning one off stops it building; its houses stay. **Guests' houses**, below, lists what invited people built. **Take down** deletes one from the live street for good.
- **Replays** shows how a finished house was made. It sends nothing to a model, so it's free and can't fail in a demo.

**See it as a visitor** turns all of this off. The Maker button then hides until you point at its corner.

The seven historical houses, their tiles, the sign, the lookout, the drainpipes and the lamps were made with Nano Banana too. They show what each tradition looks like and aren't photographs of real buildings or tiles.

The server code is in `_functions/`. It runs only in a local studio, with a key in `.env.local`.

## How it sounds

Sound is most of what makes this a place, and it's the easiest thing to get wrong. It should sit just above silence, so that you'd notice it stopping more than you notice it playing.

- **It starts with the opening.** The street is heard with the title, at full level within a second: each street recording fades in over its first nine seconds for the loop's crossfade, so a street that's just starting begins past that, somewhere into the recording. Browsers hold sound back until you've touched a page, so where that happens the opening shows **Turn on sound**, and the first tap starts the street without skipping the rest.
- **Sound is on unless you turn it off** (Patrick, 2026-12-17: off by default made the experience smaller). Safari never starts sound from a swipe, and an iPhone on silent mutes web pages, so the first tap anywhere plays it out loud, even on silent. Once it's been turned off, only turning it on again brings it back.
- **Everything is a real recording.** The street, bells, tram, birds and knife sharpener were all recorded in Lisbon. The guitar wasn't. Nothing is synthesized.
- **It's mixed like a film.** One thing at a time has your ear. The street sits low, and when the guitar plays it drops back further, a breath before the first note. Trams and bells wait their turn. Music and bells come back softly off the houses, which is the one part worked out in the browser.
- **Every level is in the mix.** How loud the street, each moment, the guitar and the rain are, in each light, lives in `_sound/mix.json`, which the Sound view edits. None is set in code, so what the Sound view shows is what the street plays. The balance holds in every light: the guitar about 7 to 10 dB over the street, bells and the tram 4 to 6.5, birds and the knife sharpener 1 to 2. Night is about 5 dB under day. The kept version **Balanced through the day** says what each light does.
- **One street underneath.** By day it's a morning beside the cathedral, without the motorbike that went past. At dusk it's an evening in Alfama, without the long run of a child's cries near its start (one faint call is left), and late at night the same street, much quieter.
- **A moment now and then.** Every minute or two something happens a little way off: birdsong, a church striking the quarter, a tram, a knife sharpener's flute, or from dusk the hour. Late at night only the bells are left. It never repeats the one before, and it stays at its spot as you walk past.
- **Someone plays guitar.** There's a musician with one spot on the street, towards the older houses, in every light. You hear a phrase of 4 to 9 seconds, then nothing for a minute or so. It's a Spanish classical guitar, because no Portuguese guitarra we could use was recorded cleanly enough. Its four phrases are cut from one solo, each opening on a different figure; the solo's second phrase opens as the first does, so it's left out, or the two sounded like one clip repeating. The first comes as the opening lands, and again a few seconds after each change of light. It carries the whole street, distant and full of echo from the first house, then closer and clearer as you walk up. Late at night it's further off still. It should never feel like listening to a song.
- **The lookout is open air.** At the end of the street the bed drops back, and only birds and bells carry.
- **Closeness is quiet.** With a tile in your hands, the street sounds soft and distant.
- **You hear the making.** The tile scrapes out of the wall and knocks back into it. A new one is painted with a brush, fired in a kiln, then laid piece by piece.
- **No ticks, no noise removal.** Real streets are full of tiny sharp sounds, a few thousandths of a second long. Played this quietly, they come across as static, so they're taken out, and everything longer stays. Noise removal does the opposite: it makes a quiet street flicker.
- **Nothing leaps out.** The street recordings had honks, squeaks and someone shouting. The shouting is cut, and anything else that jumps well above the street is held back at its own pitch, so footsteps and voices stay as they were.
- **Buttons are silent.** Only things you could really touch make a sound.

### Working on it together

The **Sound Design** view is the desk where the street is mixed, by people and by Claude, on the same mix. The street plays things at random, so the desk plays a fixed take of each light instead, through the street's own mix: 0:42 is the same instant for everyone.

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
