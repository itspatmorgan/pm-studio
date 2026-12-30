---
name: write-story
description: What a case study's or a product page's prototype holds, and how its storyboard canvas and its story stay the same story, when Story is enabled.
---

# Write a page's story

A case study or a product page is worked out as a story before its visuals are made. Its visuals are made with the
[use-visuals skill](../../../../platform/modules/visuals/skills/use-visuals/SKILL.md); this says what goes around them.

## A case study's prototype

Every case study's prototype holds the same things under the same names, in this order in `meta.json` `order`, so moving from one to
the next takes no learning:

- **Title**: "Case study: " and what it's about, so case studies sit together on the index.
- **`storyboard.excalidraw`**: the story, one frame a slide, and where it's worked out. Its heading is the case study's title. Each
  frame has the slide's title, its line, the version it shows, then the steps if it plays in steps. What's still open goes in
  a "Review notes" frame or on sticky notes, which stay on the canvas. When a newer version takes over from one it shows, point the embed at that.
- **`story.md`**: the same story, top to bottom. It's written from the storyboard, by the dev server each time the storyboard is saved
  or with `node src/modules/story/node/story.ts <person>/<id>`, so change the storyboard and never this. Write the first one with the command: a save only
  keeps a story that's there in step.
- **`brief.md`**: what someone needs before making anything for it: The project (facts), Who it's for, The message, Words and
  product to use, and Decided. Keep it true: change it in the same session as a decision that changes it, and leave out
  whatever another place already says, such as a list of the visuals or their versions.
- **`case-study/`**: a visual for each slide, in the story's order. The first is **`opening`**, a project card:
  slide one, and the picture that stands for the case study wherever it's listed or linked. The rest are
  product scenes, each making one slide's point. Slides that were cut go in `case-study/explored`.

A version's history is on the visual itself (its versions, and the note on each that says why it was made), so don't keep a canvas of versions.

## A product page's prototype

A product page has its own prototype, apart from any case study of the same product: the case study tells how the work was done and what
changed, and the product page asks the person reading it to try the thing. It holds the same documents, worked the same way, with
these differences:

- **Title**: the product's name, since this is where someone meets it.
- **`storyboard.excalidraw`**: one frame a section, in the page's order. Sections that are only words, such as a quote or how to get
  started, have a frame too, so the whole page's story is there, and what each section asks for or leads to is written under its line.
- **`brief.md`**: The project says what the page asks for, and The message says what the reader would get.
- **`product-page/`**: a visual for each section that has one, in the page's order. The first is **`hero`**, the picture under
  the page's headline, which stands for the page on the index. There's no opening card.
- **`videos/`**, if it has them: an `.otio` for each video of the product, after the page's own visuals.
