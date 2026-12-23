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
   the name, visual type and format and writes the folder with an empty v01. By hand, create `<visual>/v01.tsx`; the dev server
   gives the view its `@studio-id`. Group visuals in plain folders when a project needs it, and arrange them in
   `meta.json` `order` (or by dragging in the tree). A visual's folder holds only its versions. A visual is one place a picture is used (a page's
   closing, a page's share card), and its versions are the alternatives for that place: a drawing tried in another
   place is a version of that place's visual, never of this one. For a site, group the visuals by page, in the page's
   order from the top, and keep places the page no longer has in an `explored` folder under it.
3. In the view, export `visual = defineVisual({ format, type })` beside the default export: a format from
   `lib/formats.ts` and the visual's type, which sets the formats it may take; every version of a visual names the same
   one. Each visual type has a skill that says how to make it: follow it before drawing. That's the project's system's
   `skills/<type>/SKILL.md` if it has one (the system named by the project's `meta.json` `systemId`), otherwise the
   module's `src/modules/visuals/skills/<type>/SKILL.md`. Visual types (`/visuals/types`) lists them. Draw it in `<Frame format={visual.format}>` (or `<Stage>` for a scene made for a page),
   composed at the format's pixel size.
   When the same piece is needed at other sizes (a social post of an article's art), add `alsoAt: ['social-portrait']`
   with formats its visual type uses, and draw `<Frame format={useFormat(visual)}>` so each format lays out at its own size.
   Check every format on the visual's page (the chips beside its size). When a format needs a different composition,
   not just a different shape, make it a separate visual instead.
4. Use the system's components for everything drawn. Show real product and real words; never stand-ins.
5. A version declares where it stands in its own `defineVisual`: `status: 'selected'` for the pick (one per visual),
   `status: 'rejected'`, or no status while it's in the running, and `direction`, what the next version should change.
   When you pick one, take `status: 'selected'` off the previous pick. The person usually sets these on the visual's page.
   When a version goes live, add `published: { at: 'itspatmorgan.com/work', on: '2026-12-21' }` (where, and that day;
   leave `on` out rather than guess one) and leave it there after: the latest published version is the live one.
   A published version is a record: later changes start the next version. If it draws components that are about to change,
   first keep a dated copy of them in the design system and draw the version from that, so it still looks as it did.
6. For a new version, copy the lead one to the next number in the same folder (its `@studio-id` line removed, so it gets
   its own), take its status and direction off, and change it as the latest version's direction asks. What ships stays in
   the design system and on the site until the person decides, so explore in Visuals, never in the system: when a version
   changes a drawing it takes from the system, copy that drawing into the project's `_components` (or the version itself)
   and change the copy. The versions before it, and what the site shows, hold still.
7. Link to things by ID: `/visuals/<project studioId>/artifacts/<version studioId>`, never by folder name. Check it on
   `/visuals/<project studioId>` and open it at full size, in light and dark, and with reduced motion. Run `pnpm build`.
8. Put a pick to use only when the person says to (Put to use on the visual's page copies the job; picking alone doesn't).
   Its visual type's `ships` says where it goes, and the live version's `published` says where it's in use now (the
   latest published version of a visual is the live one). For one that goes into the design system: first
   copy the code the live version draws into the project, so it keeps showing what shipped; then move the new version's
   drawing into the system in place of the component the site uses, and point the new version at the system's component
   again, so the pick and the site draw the same code. For an exported one: export the pick and put the file where the
   site reads it. Then give the new version `published` (where, and today), leave the old one's as it is, and check the
   page it's on.

To feature a visual on the front page board, the person uses Add to Featured on its card in the project's Overview
(an Admin, once it has a pick). By hand, add `{ "visual": "<its pick's studioId>" }` to the end of
`src/visuals/featured.json`. The person edits what its peek says with Edit in the peek; by hand, only add `line`, `title`,
`summary` or `links` to an entry when the peek should say more than the project's own title and line. Featuring is curation, not a visual type: don't make a second copy of a visual
to feature it, and a featured visual has to be compelling on its own. A featured entry with a `clip` is recorded by
`node/record.ts` from its scene in `src/visuals/featured-scenes.js` (the Admins', like `featured.json`); add one there,
keyed by the clip's name, when a new clip is wanted.

Add a format to `lib/formats.ts` only for a new channel or board shape, with its real pixel size.

To change a visual type, edit its skill in `src/modules/visuals/skills/`; to add one, add a skill there with
`label`, `short`, `formats`, `ask` (a request someone would make for one), `gives` (what they get back) and `ships`
(where its pick goes) in its `metadata`, like the others (`visualTypes.ts`). To change how one design system
makes a visual type, give that system a skill with the type's name instead. A visual type's skill says what it's for, then
`## Compose it` and `## Check it` as short, concrete bullets.

To hand the person files, export them: `node src/modules/visuals/node/export.ts <what> (--out <folder> | --save)`
against the running studio (`--url` if it isn't on port 5173), where `<what>` is a project (its folder), a visual
(`ade/hero`) or a version's studioId. A project or visual stands for the version its card shows: its pick, or its newest
while it has none. Each version gives a file at each of its formats' exact size, encoded for the web. Ask, or follow the
request, for where the files go: `--out` writes them to a folder for the person to take elsewhere and keeps nothing in
the studio; `--save` keeps them with the project (its `hosted-media/exports/`, recorded in its `exports.json`) for
everyone with access to the repository, needs Media on, and outside the dev server needs `pnpm media push` after.
`--type` is `webp` (the default, smallest), `jpeg` (opens anywhere) or `png` (lossless, larger);
`--scale 1|2|both` and `--theme light|dark|both` say what to draw. In the app, the person selects visuals on Overview and
chooses Download or Save to cloud, and the Export dialog lists every file first; saved files are listed on the
project's Exports page.

## Change this version, or start the next

Feedback arrives two ways. **Pointed** feedback is about part of the version on stage: an element the person selected
or annotated there, or "make this smaller". **Directional** feedback is about the next attempt: a version's `direction`,
the prompt the direction sheet copies, or "try…".

- **Change the version in place** for pointed feedback on a version in the running, when the change refines what it
  already is: size, spacing, crop, words, color, a broken part. It stays the same idea, done better.
- **Start the next version** (step 6) when the feedback is directional; when the change is a different idea, such as
  another composition, component or crop, or a different thing to show, worth comparing with this one; or when the
  version is settled. Never change a pick, a published version or a rejected one in place: the pick is what's featured and shipped, and
  a rejection records a dead end. Feedback on the pick starts a version that takes over once the person picks it. A fix
  that leaves the design as it was (a typo, a broken layout) may go in place, even on the pick.
- When in-place changes add up to a different idea, stop and offer the next version instead.
- Say which you did, naming the version (v03, or v04 from v03).

A selected element names the component it came from, which is usually the system's (the case study's real product).
Change the version's own file: the version on stage is the one in the page's address
(`/visuals/<project>/artifacts/<version studioId>`), the file whose `@studio-id` is that ID. Change the system's
component only when the person asks for the component itself, since every visual and the site use it.
