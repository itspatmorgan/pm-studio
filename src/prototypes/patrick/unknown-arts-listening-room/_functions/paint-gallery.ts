// Paints the gallery wall the film is projected on, and keeps the painting. The lit room is painted from words; the dark
// room is the same picture with the lights turned off, so the two line up and the view can fade between them.
import { defineFunction, FunctionError } from '@module/functions';
import { CENTS_AN_IMAGE, imagePart, paint } from './_gemini';

const LIT = `A photograph, taken straight on at eye level with a normal lens, of one wall of a small, empty art gallery. Photorealistic, quiet, carefully composed, like an installation photograph in an exhibition catalogue.
- The wall is plain matte white plaster and fills almost the whole frame, flat and parallel to the camera, with faint texture. The right two thirds of the wall are completely bare.
- In the left third, mounted on the wall at chest height: a 1960s modernist wall-mounted hi-fi made of flat white and pale-grey metal modules in a strict grid: a record player under a clear lid with a black record on it, a control unit with a few small round knobs, and a flat perforated-metal speaker on each side. Minimal, functional, no visible brand, no lettering.
- Directly below it, a long low shelf in pale oak holding a row of about forty vinyl records standing upright in plain coloured sleeves, with one sleeve leaning face-out.
- A strip of pale polished concrete floor along the bottom eighth of the frame, with a soft reflection of the wall.
- Even, soft, cool daylight from above, as from a skylight. Gentle shadows under the hi-fi and the shelf.
No people. No text or lettering anywhere. No pictures on the wall. No border.`;

const DARK = `This exact photograph, with the gallery's lights turned off at night. It must line up exactly with the original: the same wall, the same hi-fi, shelf, records and floor in exactly the same places and sizes, the same camera position and framing. Only the light changes: the room is almost dark, a deep blue-black, with just enough faint cool light from the right to make out the shapes. One tiny warm amber pilot light glows on the hi-fi's control unit and throws a very small warm glow on the wall around it. Photorealistic. No people. No text or lettering. No border.`;

const WIDE = `Use this photograph as the reference for a new, wider photograph of the same gallery, taken from further back with a 24mm wide-angle lens, straight on, in exact one-point perspective, camera level at eye height and centred on the back wall. Photorealistic, like an architectural photograph in a design magazine. Beautifully composed and calm.
- The back wall is the wall in the reference: the same white wall-mounted hi-fi with its record player, clear lid, control unit and two flat speakers, and the same low oak shelf of records below it, in the same arrangement, on the left half of the back wall. The right half of the back wall stays completely bare white plaster, with nothing on it or in front of it.
- Now the whole end of the room is visible: both white side walls receding toward the camera, a white ceiling with one long rectangular skylight, and a polished pale concrete floor filling the lower third of the frame, softly reflecting the wall.
- In the right side wall, one tall narrow window reaching nearly from floor to ceiling, with daylight coming through it and falling across the floor.
- In the back left corner, on the floor, a large olive tree in a plain pale ceramic pot.
- In the foreground, low in the frame and left of centre, a long simple oak bench seen from behind, parallel to the back wall. It must not overlap the right half of the frame.
Soft even daylight. No people. No text or lettering anywhere. No pictures on the walls. No border.`;

const WIDE_DARK = `This exact photograph at night with the gallery's lights off. It must line up exactly with the original: every wall, the hi-fi, the shelf and records, the bench, the tree, the window, the skylight and the floor in exactly the same places and sizes, the same camera and framing. Only the light changes: the room is almost dark, a deep blue-black. Faint cold moonlight comes through the tall window and the skylight and lies in soft pale shapes on the floor. Outside the window is a dark blue night sky. One tiny warm amber pilot light glows on the hi-fi's control unit and throws a small warm glow on the wall around it. Enough faint light to make out every shape. Photorealistic. No people. No text or lettering. No border.`;

const LIVED = `Edit this photograph. Keep the camera, the framing and the room exactly as they are: the walls, ceiling, skylight, window, floor, the wall-mounted hi-fi, the shelf of records, the olive tree and the bench must stay in exactly the same places, sizes and perspective. Add only these things, so it becomes a musician's own listening room that someone clearly spends time in:
- A large, worn, faded antique Persian rug in deep reds, rust and indigo, lying flat on the concrete floor under the bench and reaching well out to the right and toward the camera. A second, smaller, overlapping Persian rug at an angle beside it, as in a recording studio.
- A slim floor lamp with a warm linen drum shade standing on the floor between the olive tree and the hi-fi, switched off.
- On the bench: a folded wool blanket, and an open notebook with a pencil.
- On the floor, leaning against the back wall just to the right of the record shelf: a small stack of five or six record sleeves.
- A ceramic mug on the floor beside the bench.
The right half of the back wall must stay completely bare white plaster with nothing on it or in front of it. Photorealistic, soft even daylight. No people. No text or lettering. No border.`;

const LIVED_DARK = `This exact photograph at night. It must line up exactly with the original: every wall, the hi-fi, the shelf and records, the bench and what is on it, the rugs, the tree, the floor lamp, the window, the skylight and the floor in exactly the same places and sizes, the same camera and framing. Only the light changes. The gallery's lights are off and the room is dim and deep blue. The floor lamp is switched on: its shade glows warm amber and throws a soft warm pool of light on the wall behind it, on the olive tree's leaves, on the floor and on the near edge of the rugs. Faint cold moonlight comes through the tall window and the skylight and lies in pale shapes on the floor and rugs. One tiny amber pilot light glows on the hi-fi's control unit. The right half of the back wall is dark and bare. Enough light to make out every shape. Photorealistic, like a cinematographer lit it. No people. No text or lettering. No border.`;

const PAIRED = `Edit this photograph. Change only the wall-mounted hi-fi and the floor lamp; everything else must stay exactly as it is, in the same place, size and perspective: the room, the skylight, the window, the olive tree, the shelf of records, the leaning sleeves, the bench and what is on it, the mug, both rugs, the camera and framing.
The hi-fi must be a symmetrical stereo system: add a second speaker to its left end, identical to the pale grey square speaker on its right end, the same size and height, touching the record player. Reading left to right the hi-fi is now: speaker, record player with its clear lid raised, the two stacked control units, speaker. The record player, the control units and the right speaker stay exactly where they are.
Move the floor lamp a little to the left so it stands clear of the new left speaker, between the olive tree and the hi-fi, still switched off.
Photorealistic, soft even daylight. No people. No text or lettering. No border.`;

const HOME = `Edit this photograph. Keep the camera, the framing and the room exactly as they are. The wall-mounted hi-fi (speaker, record player, control units, speaker), the shelf of records under it, the olive tree, the bench, the walls, ceiling, skylight, window and floor must not move or change at all: same places, same sizes, same perspective. Add only these things, so it becomes a musician's own listening room that someone clearly spends time in:
- A large, worn, faded antique Persian rug in deep reds, rust and indigo, lying flat on the concrete floor under the bench and reaching out to the right and toward the camera. A second, smaller Persian rug overlapping it at an angle, as in a recording studio.
- In the far right corner of the room, on the floor where the back wall meets the right wall beside the window: a small, low, quiet arrangement of five pillar candles of different heights, unlit, some standing on a flat stone, with a few smooth river stones, a piece of pale driftwood and a low stoneware vase holding a few dried grasses and one bare branch. It stays low, below knee height.
- On the bench: a folded wool blanket, and an open notebook with a pencil.
- On the floor, leaning against the back wall just to the right of the record shelf: a small stack of five or six record sleeves.
- A ceramic mug on the floor beside the bench.
No floor lamp. Nothing else on the walls. The right half of the back wall must stay completely bare white plaster from the floor arrangement upward. Photorealistic, soft even daylight. No people. No text or lettering. No border.`;

const HOME_DARK = `This exact photograph at night. It must line up exactly with the original: every wall, the hi-fi, the shelf and records, the bench and what is on it, the rugs, the tree, the candles and stones in the corner, the window, the skylight and the floor in exactly the same places and sizes, the same camera and framing. Only the light changes. The room's lights are off and it is dim and deep blue. The candles in the right corner are all lit: small steady flames that throw a soft warm amber glow up the two walls of that corner, across the floor near them and onto the edge of the nearest rug, fading quickly. Faint cold moonlight comes through the tall window and the skylight and lies in pale shapes on the floor and rugs. One tiny amber pilot light glows on the hi-fi's control unit. The back wall above the candles is dark and bare. Enough light to make out every shape. Photorealistic, like a cinematographer lit it. No people. No text or lettering. No border.`;

const TREATED = `Edit this photograph. Keep the camera, the lens, the framing and the room's shape exactly as they are: the walls, floor, skylight and tall window stay in exactly the same places. These must stay pixel for pixel where they are, at the same size: the wall-mounted hi-fi in the middle (record player with its clear lid open, control units, both grey speakers), the low wooden shelf of records under it, the few sleeves leaning beside the shelf, the olive tree in its pot, and the candles, stones, vase and driftwood in the right corner.
Turn this sterile white gallery into a warm, private listening room, built by someone who cares about sound and comfort:
- Acoustic treatment, beautifully made. The left half of the back wall, behind the olive tree and the hi-fi, from floor to ceiling, is covered in fine vertical oak slats over dark felt, ending in a clean vertical edge just to the right of the right-hand speaker. The left side wall has three tall fabric-wrapped acoustic panels in oatmeal, clay and moss-coloured wool, evenly spaced. The right side wall, nearer to us than the window, has one matching panel. A few thin felt baffles hang from the ceiling on either side of the skylight.
- A heavy natural linen curtain hangs beside the tall window, drawn back.
- Remove the wooden bench. In its place in the foreground, on the large Persian rug, two big, soft, slouchy beanbag chairs, one in worn caramel corduroy and one in cream boucle, with the dents of having been sat in, facing the back wall. The grey woven throw is over one of them. Between them a small low wooden stool with the ceramic mug and the open notebook on it. One or two large floor cushions lie on the other rug. Nothing in the foreground is taller than the bottom of the record shelf.
- Keep both Persian rugs.
The right half of the back wall, between the slats and the corner, must stay completely bare smooth white plaster from the candles up to the ceiling: a film is projected there. Soft, warm late-morning daylight, natural materials, understated, lived in, like a photograph in an architecture magazine. Photorealistic. No people. No text or lettering. No border.`;

const TREATED_DARK = `This exact photograph at night. It must line up exactly with the original: every wall, slat, acoustic panel and curtain, the hi-fi, the shelf and records, the beanbags, cushions, stool and rugs, the tree, the candles and stones in the corner, the window, the skylight and the floor in exactly the same places and sizes, the same camera and framing. Only the light changes. The room's lights are off and it is dim and deep blue. The candles in the right corner are all lit: small steady flames that throw a soft warm amber glow up the two walls of that corner, across the floor near them and onto the nearest cushion and rug, fading quickly. Faint cold moonlight comes through the tall window and the skylight. One tiny amber pilot light glows on the hi-fi's control unit. The bare white wall above the candles is dark and empty. Enough light to make out every shape. Photorealistic, like a cinematographer lit it. No people. No text or lettering. No border.`;

const NOIR = `This exact photograph, relit as a scene from a 1940s film noir. It must line up exactly with the original: every wall, slat, acoustic panel and curtain, the hi-fi, the shelf and records, the beanbags, cushions, stool and rugs, the tree, the candles and stones in the corner, the window, the skylight and the floor in exactly the same places and sizes, the same camera and framing. Nothing is added, moved or removed. Only the light and the weather change.
It is very late on a wet night. The room is almost black, with deep, rich shadows and very little colour. Two lights shape it:
1. A hard, warm streetlight from a window behind the camera, high on the right, shines through venetian blinds onto the left side of the room only. It lays slanted bands of thin bright and dark stripes across the oak slats between the olive tree and the hi-fi, over the tree's leaves, across the left-hand speaker and the spines of the records on the shelf, and over the caramel beanbag. The stripes are irregular, as real blinds are: some thicker, some fainter, softening and fading unevenly toward the edges, and they bend and break over every shape they cross.
The bare plaster on the right half of the back wall, from the edge of the slats to the curtain, stays plain, dark and evenly unlit, with no stripes, no patch of light and no shadow pattern on it at all: a film will be projected there.
2. Outside the tall window on the right it is raining. The glass is covered in raindrops and running water, and behind it, out of focus, a red neon sign glows. Its red light spills onto the window's edge, the folds of the linen curtain, the right-hand wall panel and the driftwood, and lies as a long red reflection on the polished concrete floor below.
The candles are lit but low, small and amber. A tiny amber pilot light glows on the hi-fi. The skylight is black with rain on it. The pale beanbag is a near-silhouette with a thin rim of light. Rich contrast, fine film grain, shot by a master cinematographer. Photorealistic. No people. No smoke. No readable text or lettering anywhere. No border.`;

type Light = 'lit' | 'dark' | 'wide' | 'wide-dark' | 'lived' | 'lived-dark' | 'paired' | 'paired-dark' | 'home' | 'home-dark' | 'treated' | 'treated-dark' | 'noir';

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['hosted-media/gallery'],
  published: false,
  input(body: unknown) {
    const { light, from } = (body ?? {}) as Record<string, unknown>;
    if (light !== 'lit' && light !== 'dark' && light !== 'wide' && light !== 'wide-dark' && light !== 'lived' && light !== 'lived-dark' && light !== 'paired' && light !== 'paired-dark' && light !== 'home' && light !== 'home-dark' && light !== 'treated' && light !== 'treated-dark' && light !== 'noir')
      throw new FunctionError('Say which to paint: lit, dark, wide, wide-dark, lived, lived-dark, paired, paired-dark, home, home-dark, treated, treated-dark or noir.');
    if (light !== 'lit' && !imagePart(from)) throw new FunctionError('Send the painting to work from.');
    return { light, from: light === 'lit' ? null : (from as string) };
  },
  async run({ input: { light, from }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const words = { lit: LIT, dark: DARK, wide: WIDE, 'wide-dark': WIDE_DARK, lived: LIVED, 'lived-dark': LIVED_DARK, paired: PAIRED, 'paired-dark': LIVED_DARK, home: HOME, 'home-dark': HOME_DARK, treated: TREATED, 'treated-dark': TREATED_DARK, noir: NOIR }[light as Light];
    const parts = from ? [imagePart(from)!, { text: words }] : [{ text: words }];
    const image = await paint(secrets.GEMINI_API_KEY, parts, '16:9');
    const bytes = Uint8Array.from(atob(image.data), c => c.charCodeAt(0));
    const file = `hosted-media/gallery/${light}.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, bytes);
    return { file };
  },
});
