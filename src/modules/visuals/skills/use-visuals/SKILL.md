---
name: use-visuals
description: Make a visual (a view drawn at a named format), add a format, or draw a view at a format, when Visuals is enabled.
---

# Use Visuals

Read [the module README](../../README.md) first.

A visual lives in a project (the work it is for, such as a case study) as a visual with versions. See the README's model.

Before making or changing a visual, read the project's documents, if it has any (a brief or notes the person added as
artifacts): who it's for, the message, the real product and words to use. When a session settles something every
visual in the project will need, suggest a document for it rather than creating one unasked.

To make a visual:

1. Find its project in `src/visuals/`, or start one. With the dev server running, New project on `/visuals` does it (a
   name, a line, a system). By hand: `src/visuals/<project>/meta.json` (`formatVersion`, `title`, `line`, `created`,
   `ownerContributorId`, `systemId`, `maintainers`). The dev server (or `pnpm studio identify src/visuals/<project> --yes`)
   adds its permanent `studioId`; never write or change one by hand.
2. A visual is a folder of versions in the project, named by its folder: a few words in lowercase and dashes, such as
   `missed-threats`. Prefer New visual (the first choice under the + beside a project's Artifacts heading), which asks for
   the name, family and format and writes the folder with an empty v01. By hand, create `<visual>/v01.tsx`; the dev server
   gives the view its `@studio-id`. Group visuals in plain folders when a project needs it, and arrange them in
   `meta.json` `order` (or by dragging in the tree). A visual's folder holds only its versions.
3. In the view, export `visual = defineVisual({ format, family })` beside the default export: a format from
   `lib/formats.ts` and the visual's family from `src/visuals/families.json` (which sets the formats it may take; every version of a
   visual names the same one). Draw it in `<Frame format={visual.format}>` (or `<Stage>` for a scene made for a page),
   composed at the format's pixel size.
4. Use the system's components for everything drawn. Show real product and real words; never stand-ins.
5. A version declares where it stands in its own `defineVisual`: `status: 'selected'` for the pick (one per visual),
   `status: 'rejected'`, or no status while it's in the running, and `direction`, what the next version should change.
   When you pick one, take `status: 'selected'` off the previous pick. The person usually sets these on the visual's page.
6. For a new version, copy the lead one to the next number in the same folder (its `@studio-id` line removed, so it gets
   its own), take its status and direction off, and change it as the latest version's direction asks.
7. Link to things by ID: `/visuals/<project studioId>/artifacts/<version studioId>`, never by folder name. Check it on
   `/visuals/<project studioId>` and open it at full size, in light and dark, and with reduced motion. Run `pnpm build`.

To feature a visual on the front page board, the person uses Add to Featured on its card in the project's Overview
(an Admin, once it has a pick). By hand, add `{ "visual": "<its pick's studioId>" }` to the end of
`src/visuals/featured.json`. The person edits what its peek says with Edit in the peek; by hand, only add `line`, `title`,
`summary` or `links` to an entry when the peek should say more than the project's own title and line. Featuring is curation, not a family: don't make a second copy of a visual
to feature it, and a featured visual has to be compelling on its own.

Add a format to `lib/formats.ts` only for a new channel or board shape, with its real pixel size.
