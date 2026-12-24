---
name: use-visuals
description: Make a visual (a view drawn at a named format), add a format, or draw a view at a format, when Visuals is enabled.
---

# Use Visuals

Read [the module README](../../README.md) first.

A visual lives in a prototype, the project it is for (such as a case study), beside its views, documents and canvases, as a folder of versions. See the README's model.
Some projects are still in `src/visuals/<project>/` and are moving into prototypes. Work on one where you find it, with its address and commands as they are there (`/visuals/<project studioId>`, its folder's name alone), and never start one there.

Before making or changing a visual, read the project's documents, if it has any (a brief or notes the person added as
artifacts): who it's for, the message, the real product and words to use. When a session settles something every
visual in the project will need, suggest a document for it rather than creating one unasked.

To make a visual:

1. Find the prototype it's for in `src/prototypes/<person>/<id>/`. The visuals of a site, a product or a case study go in the
   prototype that already holds that work. When there is none, start one as any prototype is started: New prototype in the
   app, or `pnpm new "<name>" --system <system>`. Only its owner and the Admins change it.
2. A visual is a folder of versions in the project, named by its folder: a few words in lowercase and dashes, such as
   `missed-threats`. Prefer New visual (under the + beside the prototype's Artifacts heading), which asks for
   the name, visual type and format and writes the folder with an empty v01. By hand, create `<visual>/v01.tsx`; the dev server
   gives the view its `@studio-id`. Group visuals in plain folders when a project needs it, and arrange them in
   `meta.json` `order` (or by dragging in the tree). A visual's folder holds only its versions. A visual is one place a picture is used (a page's
   closing, a page's link preview), and its versions are the alternatives for that place: a drawing tried in another
   place is a version of that place's visual, never of this one. For a site, group the visuals by page, in the page's
   order from the top, and keep places the page no longer has in an `explored` folder under it.
3. In the view, export `visual = defineVisual({ format, type })` beside the default export: a format from
   `lib/formats.ts`, and the visual's type when it's one of the kinds this studio makes often. Leave `type` out for anything
   else, such as a one-off image or a new idea; never pick the nearest type to fill it in. A type sets the formats a visual
   may take, and all its versions say the same. Each visual type has a skill that says how to make it: follow it before drawing. That's the project's system's
   `skills/<type>/SKILL.md` if it has one (the system named by the project's `meta.json` `systemId`), otherwise the
   module's `src/modules/visuals/skills/<type>/SKILL.md`. Visual types (`/visuals/types`) lists them. Draw it in `<Frame format={visual.format}>` (or `<Stage>` for a scene made for a page),
   composed at the format's pixel size.
   When the same piece is needed at other sizes (a social post of an article's art), add `alsoAt: ['social-portrait']`
   with formats its visual type uses (any, without one), and draw `<Frame format={useFormat(visual)}>` so each format lays out at its own size.
   Check every format on the visual's page (the chips beside its size). When a format needs a different composition,
   not just a different shape, make it a separate visual instead.
4. Use the system's components for everything drawn. Show real product and real words; never stand-ins.
5. A version declares where it stands in its own `defineVisual`: `status: 'selected'` for the pick (one per visual), `live` for the
   one in use (step 8),
   `status: 'rejected'`, or no status while it's in the running, and `direction`, what the next version should change.
   When you pick one, take `status: 'selected'` off the previous pick. The person usually sets these on the visual's page.
6. For a new version, copy the lead one to the next number in the same folder (its `@studio-id` line removed, so it gets
   its own), take its status, `live` and direction off, and change it as the latest version's direction asks. The versions
   before it, and what the site shows, hold still, so never change a drawing they share:
   - When the change fits in the project, copy the drawing into the project's `_components` (or the version itself) and
     change the copy. What ships stays in the system until the pick is put to use.
   - When it can't be copied there (it needs packages or styles only the system may use, as a product demo does), keep the
     old one instead: copy what the live version draws to a dated folder in the system's own package, draw the live version
     and any others that share it from that, then change the system's component. Do this only for a site that installs the
     system at a fixed version, so it holds still until that version moves.
7. Link to things by ID: `/prototypes/<prototype studioId>/artifacts/<version studioId>`, never by folder name. Check it on
   `/prototypes/<prototype studioId>/overview` and open it at full size, in light and dark, and with reduced motion. Run `pnpm build`.
8. Put a pick to use only when the person says to (Put to use on the visual's page copies the job; picking alone doesn't).
   Its visual type's `ships` says where it goes (without a type, the person does), and the live version's `live` says where it's in use now
   (`live: 'itspatmorgan.com/work'`, on at most one version of a visual). For one that goes into the design system: make
   sure the live version draws from a copy of its own (step 6), so it keeps showing what shipped; then put the new version's
   drawing in the system in place of the component the site uses, if it isn't there already, and point the new version at
   the system's component, so the pick and the site draw the same code. For an exported one: export the pick and put the file where the
   site reads it. Once it's on the site, move `live` from the old version to the new one, and check the page it's on.

To feature a visual on the front page board, the person uses Add to Featured on its card in the project's Overview
(an Admin, once it has a pick). By hand, add `{ "visual": "<its pick's studioId>" }` to the end of
`src/visuals/featured.json`. The person edits what its peek says with Edit in the peek; by hand, only add `line`, `title`,
`summary` or `links` to an entry when the peek should say more than the project's own title and line. Featuring is curation, not a visual type: don't make a second copy of a visual
to feature it, and a featured visual has to be compelling on its own. A featured entry with a `clip` is recorded by
`node/record.ts` from its scene in `src/visuals/featured-scenes.js` (the Admins', like `featured.json`); add one there,
keyed by the clip's name, when a new clip is wanted.

Add a format to `lib/formats.ts` only for a new channel or board shape, with its real pixel size.

A visual type is for something the studio makes again and again: people ask for it by name, it has one job and a known place to
go, and enough have been made to know what makes a good one. Explore freely without one. When a third visual of the same kind
is being made, suggest promoting it to a type, and write its skill from what worked in the picks and what the directions
kept asking for; then give those visuals the type. Add or remove a type only when the person agrees.

To change a visual type, edit its skill in `src/modules/visuals/skills/`; to add one, add a skill there with
`label`, `short`, `group` (Website, Writing, Social or Video), `formats`, `gives` (what they get back) and `ships`
(where its pick goes) in its `metadata`, like the others (`visualTypes.ts`). To change how one design system
makes a visual type, give that system a skill with the type's name instead. A visual type's skill says what it's for, then
`## Compose it` and `## Check it` as short, concrete bullets.

To hand the person files, export them: `node src/modules/visuals/node/export.ts <what> (--out <folder> | --save)`
against the running studio (`--url` if it isn't on port 5173), where `<what>` is a prototype (`<person>/<id>`), a visual
(`<person>/<id>/hero`) or a version's studioId. A project or visual stands for the version its card shows: its pick, or its newest
while it has none. Each version gives a file at each of its formats' exact size, encoded for the web. Ask, or follow the
request, for where the files go: `--out` writes them to a folder for the person to take elsewhere and keeps nothing in
the studio; `--save` keeps them with the project (its `hosted-media/exports/`, recorded in its `exports.json`) for
everyone with access to the repository, needs Media on, and outside the dev server needs `pnpm media push` after.
`--type` is `webp` (the default, smallest), `jpeg` (opens anywhere) or `png` (lossless, larger);
`--scale 1|2|both` and `--theme light|dark|both` say what to draw. In the app, the person selects visuals on Overview and
chooses Download or Save to cloud, and the Export dialog lists every file first; saved files are listed on the
project's Exports page.

## A case study's project

Every case study's project holds the same things under the same names, in this order in `meta.json` `order`, so moving from one to
the next takes no learning:

- **Title**: "Case study: " and what it's about, so case studies sit together on the index.
- **`storyboard.excalidraw`**: the story, one frame a slide, and where it's worked out. Its heading is the case study's title. Each
  frame has the slide's title, its line, the version it shows, then the steps if it plays in steps. What's still open goes in
  a "Review notes" frame or on sticky notes, which stay on the canvas. When a newer version takes over from one it shows, point the embed at that.
- **`story.md`**: the same story, top to bottom. It's written from the storyboard, by the dev server each time the storyboard is saved
  or with `node src/modules/visuals/node/story.ts <person>/<id>`, so change the storyboard and never this. Write the first one with the command: a save only
  keeps a story that's there in step.
- **`brief.md`**: what someone needs before making anything for it: The project (facts), Who it's for, The message, Words and
  product to use, and Decided. Keep it true: change it in the same session as a decision that changes it, and leave out
  whatever another place already says, such as a list of the visuals or their versions.
- **`case-study/`**: a visual for each slide, in the story's order. The first is **`opening`**, a [project card](../project-card/SKILL.md):
  slide one, and the picture that stands for the case study wherever it's listed or linked. The rest are
  [product scenes](../product-scene/SKILL.md), each making one slide's point. Slides that were cut go in `case-study/explored`.

A version's history is on the visual itself (its versions, their status and direction), so don't keep a canvas of versions.

## A product page's project

A product page has its own project, apart from any case study of the same product: the case study tells how the work was done and what
changed, and the product page asks the person reading it to try the thing. It holds the same documents, worked the same way, with
these differences:

- **Title**: "Product page: " and the product.
- **`storyboard.excalidraw`**: one frame a section, in the page's order. Sections that are only words, such as a quote or how to get
  started, have a frame too, so the whole page's story is there, and what each section asks for or leads to is written under its line.
- **`brief.md`**: The project says what the page asks for, and The message says what the reader would get.
- **`product-page/`**: a visual for each section that has one, in the page's order. The first is **`hero`**, the picture under
  the page's headline, which stands for the page on the index. There's no opening card.

## Change this version, or start the next

Feedback arrives two ways. **Pointed** feedback is about part of the version on stage: an element the person selected
or annotated there, or "make this smaller". **Directional** feedback is about the next attempt: a version's `direction`,
the prompt the direction sheet copies, or "try…".

- **Change the version in place** for pointed feedback on a version in the running, when the change refines what it
  already is: size, spacing, crop, words, color, a broken part. It stays the same idea, done better.
- **Start the next version** (step 6) when the feedback is directional; when the change is a different idea, such as
  another composition, component or crop, or a different thing to show, worth comparing with this one; or when the
  version is settled. Never change a pick, the live version or a rejected one in place: the pick is what's featured and shipped, and
  a rejection records a dead end. Feedback on the pick starts a version that takes over once the person picks it. A fix
  that leaves the design as it was (a typo, a broken layout) may go in place, even on the pick.
- When in-place changes add up to a different idea, stop and offer the next version instead.
- Say which you did, naming the version (v03, or v04 from v03).

A selected element names the component it came from, which is usually the system's (the case study's real product).
Change the version's own file: the version on stage is the one in the page's address
(`…/artifacts/<version studioId>`), the file whose `@studio-id` is that ID. Change the system's
component only when the person asks for the component itself, since every visual and the site use it.
