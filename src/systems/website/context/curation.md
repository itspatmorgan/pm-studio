---
title: Website curation
description: Source, decisions, and next steps for the Website system.
---

## Source

itspatmorgan.com, the sibling checkout at `~/Developer/itspatmorgan.com`, at commit `c29a77f`, the version deployed on 2026-12-21. An Astro 7 site with Tailwind 4, shadcn base-nova on Base UI, Hugeicons, and Motion.

## The record

Website and the itspatmorgan.com prototype are the record of the site before its 2026 redesign, which is built on Paper. All of it is from one version, commit `c29a77f`, deployed on 2026-12-21:

- **Code:** this system and the prototype. Ported from the site at `4280189` (2026-11-01), then brought up to `c29a77f` on 2026-12-21: content taken again, the Studio feed (`/studio`) and Links (`/links`) pages added, the Lab retired as the site retired it (to `/studio`, with each experiment redirected into Studio), Home's featured writing, Studio feed row and dot halo, Writing's All and Featured filters, an article's first-published note, and the Design Studio page's star count and v0.6.1 install prompts. The kit in `kit/` is commit `9507900e` (2026-12-15), identical to the kit at `c29a77f`.
- **Pictures:** `archive-2026-12/live-site.excalidraw` in the prototype, full-page screenshots of the deployed site on 2026-12-21. Every view was checked against them.
- **Source:** the site's repository at `c29a77f`.

Nothing syncs the record any more. The redesign replaces the site's pages and removes its kit, so there's no later version of this design to take; the snapshot script and the sync-from-site skill were retired on 2026-12-21, after the last refresh, and git history keeps them.

What the record leaves out, on purpose: the internal `/style-guide` page, the 404 page, and `/design-studio/agent.txt` as its own address (its words are the Design Studio view's Agent mode). Two things are frozen at their value that day: the Design Studio page's GitHub star count (229, which the site reads from GitHub at each build) and the Studio feed's four items. The prototype's [cutover map](../../../prototypes/patrick/itspatmorgan-com/cutover.md) lists every live address with its view here and what the new edition does with it.

## Decisions

- Marketing was renamed to Website and rebuilt from the site; its sample prototype, Design Studio Marketing, was deleted at Patrick's request.
- Website is the studio's default and only system. The Product starter, Parker's sample prototypes and profile, and the archived Lab prototypes were deleted on 2026-11-01; git history keeps them.
- Tokens are copied exactly from the site. Utility steps are limited to those the site uses.
- The Lab experiments (Pattern Engine, Pixel Mark, Pixel Wave) were views in the itspatmorgan.com prototype's `lab/` from 2026-11-01. The site retired the Lab on 2026-12-05 for the Studio feed, so they were removed with the Lab card and Lab page components on 2026-12-21; git history keeps them. Pattern Engine lives on as its own prototype, Pixel Wave and the Logo's mark studies as this system's components.
- The site's pages share one prototype, itspatmorgan.com, one view per page, on the `SiteShell` component. About and Work are built, with real content.
- Work's case study cards show each case study's share card where the site shows its live opening demo, until the demos are ported.

- Every page of the site has a view in the itspatmorgan.com prototype: Home, About, Work, the four case studies, Design Studio, Studio feed, Writing (all 193 articles listed, 27 featured) and one article template shown with a sample covering every hero generator, theme, and prose pattern, Community, Colophon, and Links. Content was taken from the site at `c29a77f`.
- Project cards show each case study's live opening demo, as on the site.

## Next

The record is complete. What's left belongs to the cutover: the new edition decides each address in the cutover map, and once itspatmorgan.com serves it, this system stays as the reference for what came before.
