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
   name, a line, a system). By hand: `src/visuals/<project>/` with `meta.json` (`formatVersion`,
   `title`, `line`, `created`, `ownerContributorId`, `systemId`, `maintainers`, `visuals: []`) and `_iterations.json`
   (`{ "formatVersion": 1, "versions": {} }`). The dev server (or `pnpm studio identify src/visuals/<project> --yes`)
   adds its permanent `studioId`; never write or change one by hand.
2. Pick the visual's family in `families.ts` (it sets the formats it may take) and add the visual to `visuals` in
   `meta.json`, in the project's order: `{ "studioId", "id", "name", "title", "family" }`. Prefer New visual, which
   writes all of it. By hand, its `studioId` is a new permanent identity (sixteen lowercase letters and digits, unique,
   never reused or changed). Its id is its folder's name; its name is a few words to remember it by (up to 24
   characters, such as "Missed threats"); its title is a sentence on what it says. Link to things by ID:
   `/visuals/<project studioId>/artifacts/<visual or version studioId>`, never by folder name.
3. Create `<visual>/v01.tsx` (New visual, the + beside a project's Visuals heading, adds the visual and an empty v01 with
   its identity; then draw it). With the dev server running, the view gets its `@studio-id`; then mark it `selected` in
   `_iterations.json`, keyed on that id.
4. In the view, export `visual = defineVisual({ format })` beside the default export, and draw it in
   `<Frame format={visual.format}>` (or `<Stage>` for a scene made for a page). Compose at the format's pixel size.
5. Use the system's components for everything drawn. Show real product and real words; never stand-ins.
6. For a new version, copy the selected one to the next number in the same visual, change it, and record its status and
   a note.
7. Check it on `/visuals/<project>` and open it at full size, in light and dark, and with reduced motion. Run
   `pnpm build`.

To feature a visual on the front page board, add it to `featured.ts` as `<project>/<visual>` with its tile width, peek line,
title, summary and links. Featuring is curation, not a family: don't make a second copy of a visual to feature it. Only a
visual whose selected version is drawn at a board format can be featured, and it has to be compelling on its own.

Add a format to `lib/formats.ts` only for a new channel or board shape, with its real pixel size.
