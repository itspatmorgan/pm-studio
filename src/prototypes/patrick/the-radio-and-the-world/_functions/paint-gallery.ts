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

export default defineFunction({
  secrets: ['GEMINI_API_KEY'],
  saves: ['hosted-media/gallery'],
  published: false,
  input(body: unknown) {
    const { light, from } = (body ?? {}) as Record<string, unknown>;
    if (light !== 'lit' && light !== 'dark' && light !== 'wide' && light !== 'wide-dark' && light !== 'lived' && light !== 'lived-dark')
      throw new FunctionError('Say which to paint: lit, dark, wide, wide-dark, lived or lived-dark.');
    if (light !== 'lit' && !imagePart(from)) throw new FunctionError('Send the painting to work from.');
    return { light, from: light === 'lit' ? null : (from as string) };
  },
  async run({ input: { light, from }, secrets, spend, save }) {
    await spend(CENTS_AN_IMAGE);
    const words = { lit: LIT, dark: DARK, wide: WIDE, 'wide-dark': WIDE_DARK, lived: LIVED, 'lived-dark': LIVED_DARK }[light];
    const parts = from ? [imagePart(from)!, { text: words }] : [{ text: words }];
    const image = await paint(secrets.GEMINI_API_KEY, parts, '16:9');
    const bytes = Uint8Array.from(atob(image.data), c => c.charCodeAt(0));
    const file = `hosted-media/gallery/${light}.${image.mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
    await save(file, bytes);
    return { file };
  },
});
