---
studioId: ggppj2d3bpxhjbv7
title: Art Brief
---

New Unknown Arts collages for the Home view, made with Nano Banana by an agent on Patrick's machine, where the Google API key lives. The page reads as one story told top to bottom, and each chapter has one piece of art. Today those pieces are existing Unknown Arts collages standing in. This brief is for replacing them.

## The slots

Each slot is one file in `assets/art/`. Replace a file under the same name and the page picks it up. No code changes needed.

| File | Where it sits | What it's for | Crop notes |
| --- | --- | --- | --- |
| `path.webp` | II. A pathless path, under the pull quote | Patrick's own journey: one person, many rooms | Shown whole at 4:3 beside a timeline. Patrick's likeness must come from his real photos, unchanged. |
| `unknown-arts.webp` | III. Unknown Arts, full width behind the Ovid epigraph | Daedalus setting his mind to unknown arts | Shown about 16:9 to 2:1, cropped from the center. The Latin sits over the lower left half under a dark gradient, so keep that area calm. |
| `conversations.webp` | IV. In conversation, beside the podcasts and features | Ideas passed between people | Shown about 4:3 next to a list. |
| `closing.webp` | The closing card, behind "Let's craft a better future, together." | A way out of the labyrinth: a path up and into the open | Shown about 2.3:1 on desktop and taller on phones, cropped from the center. The line sits lower left under a dark gradient. |

## The style

Match the Unknown Arts collages already in `assets/unknown-arts/` and the stand-ins in `assets/art/`:

- Torn and cut paper on a warm cream ground, with visible grain.
- Gold leaf, rust and ochre paper, black slabs with dry-brush texture, pale stone.
- Black-and-white photographic fragments, such as mountains, clouds, rock, classical columns and stairs.
- Geometry does the composing: rectangles, circles, a single triangle, strong verticals.
- At most one small human figure, seen from a distance or from behind. The exceptions are the stand-ins' real portraits of Patrick.
- Quiet, warm and a little mysterious. Editorial, not illustrative.

## The thread through it

The newsletter takes its name from Ovid's Metamorphoses (VIII.188): *Et ignotas animum dimittit in artes, naturamque novat.* "He sets his mind to unknown arts, and alters nature." Daedalus, shut in the labyrinth he built, turns to an untried craft and makes wings to get out.

Let the myth show through the motifs without telling it scene by scene:

- **Wings and feathers:** laid out like a maker's materials, or a single feather. Never a costume.
- **Wax:** golden discs and drips. The sun as a gold-leaf circle.
- **The labyrinth:** walls, corridors and stairs as cut paper. The way out is a doorway, an opening in the sky, or stairs going up.
- **The workshop:** tools, a drafting compass, plans. The craft, not the hero.
- **The sea:** a low horizon in the distance.

Avoid the literal set piece, a winged man falling from the sky. The page is about making, not about falling.

## Rules

- No text, letters or logos in the image.
- No real people except Patrick. Patrick only from the photos in `assets/about/`, and never altered.
- At least 1232 × 928 (4:3). Bigger is fine, as long as the important part survives the center crops above.
- Save as WebP (quality about 82), under 250 KB, under the slot's name.
- Each piece sits on a card in light and dark mode, so keep its own ground cream, not transparent.

## How to work

1. Start from the house style. Send two or three of the existing collages as reference images with each prompt. For example: "A new collage in the same style as these: cut and torn paper on cream, gold leaf, black slabs, black-and-white photo fragments. Subject: …".
2. For each slot, make four to six options with Nano Banana. The Rua dos Azulejos prototype already calls it (`../rua-dos-azulejos/_functions/_gemini.ts`, the `GEMINI_API_KEY` secret). Keep drafts out of the repository.
3. Show Patrick one contact sheet per slot, with all the options side by side at the size the page shows them. That's how he likes to review.
4. Put his pick into `assets/art/` under the slot's name, then check the Home view in light and dark and at phone width.

The mark at the top of the page cuts its squares from `assets/unknown-arts/`, not from these slots, so new art never changes the logo. To recolor the mark, change the swatches in `_components/marks.tsx`.
