# Story

A case study's or product page's prototype has a storyboard, a canvas with a frame for each slide, and a story, the same words
as a document read from top to bottom. The storyboard is the one to edit. `node/story.ts` writes `story.md` from
`storyboard.excalidraw`, and leaves alone a `story.md` someone wrote themselves.

- The dev server runs it whenever the storyboard of a prototype that has a story is saved (`vite.ts`).
- `node src/modules/story/node/story.ts [<person>/<id>…]` writes the ones named, or every prototype's. The first story is made this way.

The [write-story skill](skills/write-story/SKILL.md) says what these prototypes hold and how a frame is read.
